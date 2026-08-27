import { app, BrowserWindow, ipcMain } from 'electron';
import { join } from 'path';
import { DatabaseService, initSqlJsInstance, createDatabaseService } from './database';
import { validateCredentials, isSessionActive, logout } from './auth';
import { WindowsFocusController } from './windows/focusController';
import { startCalendarReminderScheduler } from './scheduler/calendarReminders';

let dbService: DatabaseService | null = null;
const focusController = new WindowsFocusController();
let activeFocusAttemptId: number | null = null;

function requireDatabase(): DatabaseService {
  if (!dbService) {
    throw new Error('Database is not ready');
  }
  return dbService;
}

function validateSlot(slot: { title: string; startTime: string; endTime: string; weekdays: number; color: string }) {
  if (!slot.title.trim()) throw new Error('A timetable title is required');
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(slot.startTime) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(slot.endTime)) {
    throw new Error('Use a valid start and end time');
  }
  if (slot.startTime >= slot.endTime) throw new Error('End time must be after start time');
  if (!Number.isInteger(slot.weekdays) || slot.weekdays < 1 || slot.weekdays > 127) {
    throw new Error('Select at least one day');
  }
  if (!/^#[0-9a-f]{6}$/i.test(slot.color)) throw new Error('Invalid category color');
}

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

function calculateStreak(database: DatabaseService, taskId: number, frequency: 'once' | 'daily' | 'weekly', weekdays: number): number {
  if (frequency === 'once') return 0;
  let streak = 0;
  const cursor = new Date(`${today()}T00:00:00Z`);
  for (let daysChecked = 0; daysChecked < 366; daysChecked += 1) {
    const dayBit = 1 << ((cursor.getUTCDay() + 6) % 7);
    if (frequency === 'daily' || weekdays & dayBit) {
      const date = cursor.toISOString().slice(0, 10);
      const instance = database.one<{ completed: number }>('SELECT completed FROM task_instances WHERE task_id = ? AND scheduled_date = ?', [taskId, date]);
      if (!instance?.completed) break;
      streak += 1;
    }
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  return streak;
}

function validateTask(task: { title: string; priority: string; frequency: string; weekdays: number; interval: number; endDate: string }) {
  if (!task.title.trim()) throw new Error('A task title is required');
  if (!['high', 'medium', 'low'].includes(task.priority)) throw new Error('Invalid task priority');
  if (!['once', 'daily', 'weekly'].includes(task.frequency)) throw new Error('Invalid recurrence frequency');
  if (!Number.isInteger(task.interval) || task.interval < 1 || task.interval > 52) throw new Error('Interval must be between 1 and 52');
  if (task.endDate && !/^\d{4}-\d{2}-\d{2}$/.test(task.endDate)) throw new Error('Invalid end date');
  if (task.frequency === 'weekly' && (!Number.isInteger(task.weekdays) || task.weekdays < 1 || task.weekdays > 127)) {
    throw new Error('Select at least one recurring day');
  }
}

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  // Load the index.html from the Vite dev server or built files
  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL);
  } else {
    mainWindow.loadFile(join(__dirname, '../dist/index.html'));
  }

  return mainWindow;
}

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
app.whenReady().then(async () => {
  // Initialize sql.js WASM module first
  await initSqlJsInstance();
  
  // Create database service and apply migrations
  dbService = createDatabaseService(app);
  try {
    dbService.applyMigrations();
    console.log('Database initialized and migrations applied at:', dbService.getPath());
    startCalendarReminderScheduler(dbService);
  } catch (error) {
    console.error('Failed to initialize database:', error);
    app.quit();
    return;
  }

  createWindow();

  app.on('activate', () => {
    // On macOS it's common to re-create a window in the dock when the icon is clicked
    // and there are no other windows open.
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

// Quit when all windows are closed, except on macOS.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// Handle IPC messages
ipcMain.handle('ping', () => 'pong');

// Auth IPC Handlers
ipcMain.handle('auth:login', (_, { username, password }) => {
  return validateCredentials(username, password);
});

ipcMain.handle('auth:check', () => {
  return isSessionActive();
});

ipcMain.handle('auth:logout', () => {
  logout();
  return true;
});

ipcMain.handle('timetable:list', () => {
  return requireDatabase().all(`
    SELECT timetable_slots.id, timetable_slots.title,
      timetable_slots.start_time AS startTime,
      timetable_slots.end_time AS endTime,
      timetable_slots.weekdays,
      COALESCE(categories.color, '#111111') AS color
    FROM timetable_slots
    LEFT JOIN categories ON categories.id = timetable_slots.category_id
    ORDER BY timetable_slots.start_time ASC
  `);
});

ipcMain.handle('timetable:create', (_, slot) => {
  validateSlot(slot);
  const database = requireDatabase();
  database.runQuery('INSERT OR IGNORE INTO categories (name, color) VALUES (?, ?)', ['Timetable', slot.color]);
  const category = database.one<{ id: number }>('SELECT id FROM categories WHERE name = ? AND color = ?', ['Timetable', slot.color]);
  database.runQuery(
    'INSERT INTO timetable_slots (title, category_id, start_time, end_time, weekdays, is_recurring) VALUES (?, ?, ?, ?, ?, 1)',
    [slot.title.trim(), category?.id ?? null, slot.startTime, slot.endTime, slot.weekdays]
  );
  return database.one('SELECT id, title, start_time AS startTime, end_time AS endTime, weekdays, ? AS color FROM timetable_slots WHERE id = last_insert_rowid()', [slot.color]);
});

ipcMain.handle('timetable:update', (_, slot) => {
  validateSlot(slot);
  const database = requireDatabase();
  database.runQuery('INSERT OR IGNORE INTO categories (name, color) VALUES (?, ?)', ['Timetable', slot.color]);
  const category = database.one<{ id: number }>('SELECT id FROM categories WHERE name = ? AND color = ?', ['Timetable', slot.color]);
  database.runQuery(
    'UPDATE timetable_slots SET title = ?, category_id = ?, start_time = ?, end_time = ?, weekdays = ? WHERE id = ?',
    [slot.title.trim(), category?.id ?? null, slot.startTime, slot.endTime, slot.weekdays, slot.id]
  );
  return database.one('SELECT id, title, start_time AS startTime, end_time AS endTime, weekdays, ? AS color FROM timetable_slots WHERE id = ?', [slot.color, slot.id]);
});

ipcMain.handle('timetable:remove', (_, id: number) => {
  if (!Number.isInteger(id)) throw new Error('Invalid timetable block');
  requireDatabase().runQuery('DELETE FROM timetable_slots WHERE id = ?', [id]);
  return true;
});

ipcMain.handle('tasks:list', () => {
  const database = requireDatabase();
  const currentDate = today();
  const rows = database.all<{
    id: number; title: string; priority: 'high' | 'medium' | 'low'; frequency: string | null;
    weekdays: number | null; interval: number | null; endDate: string | null; recurrence_rule_id: number | null; instance_id: number | null; completedToday: number | null;
  }>(`
    SELECT tasks.id, tasks.title, tasks.priority,
      CASE WHEN tasks.recurrence_rule_id IS NULL THEN 'once' ELSE recurrence_rules.frequency END AS frequency,
      COALESCE(recurrence_rules.weekdays, 0) AS weekdays,
      COALESCE(recurrence_rules.interval, 1) AS interval,
      recurrence_rules.end_date AS endDate,
      tasks.recurrence_rule_id, task_instances.id AS instance_id,
      task_instances.completed AS completedToday
    FROM tasks
    LEFT JOIN recurrence_rules ON recurrence_rules.id = tasks.recurrence_rule_id
    LEFT JOIN task_instances ON task_instances.task_id = tasks.id AND task_instances.scheduled_date = ?
    WHERE tasks.recurrence_rule_id IS NULL
      OR ((recurrence_rules.end_date IS NULL OR recurrence_rules.end_date >= ?)
        AND ((recurrence_rules.frequency = 'daily'
          AND (CAST(julianday(?) - julianday(date(recurrence_rules.created_at)) AS INTEGER) % recurrence_rules.interval = 0)
          OR (recurrence_rules.frequency = 'weekly'
            AND (CAST((julianday(?) - julianday(date(recurrence_rules.created_at))) / 7 AS INTEGER) % recurrence_rules.interval = 0)
            AND (recurrence_rules.weekdays & (1 << ((CAST(strftime('%w', ?) AS INTEGER) + 6) % 7))))))
    ORDER BY tasks.created_at DESC
  `, [currentDate, currentDate, currentDate, currentDate]);
  return rows.map(row => ({
    id: row.id, title: row.title, priority: row.priority,
    frequency: row.frequency as 'once' | 'daily' | 'weekly', weekdays: row.weekdays ?? 0, interval: row.interval ?? 1, endDate: row.endDate ?? '',
    completedToday: Boolean(row.completedToday),
    streak: calculateStreak(database, row.id, row.frequency as 'once' | 'daily' | 'weekly', row.weekdays ?? 0),
  }));
});

ipcMain.handle('tasks:create', (_, task) => {
  validateTask(task);
  const database = requireDatabase();
  const currentDate = today();
  let recurrenceRuleId: number | null = null;
  if (task.frequency !== 'once') {
    database.runQuery('INSERT INTO recurrence_rules (title, frequency, interval, weekdays, end_date) VALUES (?, ?, ?, ?, ?)', [task.title.trim(), task.frequency, task.interval, task.frequency === 'weekly' ? task.weekdays : null, task.endDate || null]);
    recurrenceRuleId = database.one<{ id: number }>('SELECT id FROM recurrence_rules WHERE id = last_insert_rowid()')?.id ?? null;
  }
  database.runQuery('INSERT INTO tasks (title, priority, recurrence_rule_id) VALUES (?, ?, ?)', [task.title.trim(), task.priority, recurrenceRuleId]);
  const id = database.one<{ id: number }>('SELECT id FROM tasks WHERE id = last_insert_rowid()')?.id;
  if (!id) throw new Error('Could not create task');
  if (task.frequency === 'once' || task.frequency === 'daily' || (task.weekdays & (1 << ((new Date().getDay() + 6) % 7)))) {
    database.runQuery('INSERT OR IGNORE INTO task_instances (task_id, scheduled_date) VALUES (?, ?)', [id, currentDate]);
  }
  return { id, title: task.title.trim(), priority: task.priority, frequency: task.frequency, weekdays: task.weekdays, interval: task.interval, endDate: task.endDate, completedToday: false, streak: 0 };
});

ipcMain.handle('tasks:toggleToday', (_, { id, completed }: { id: number; completed: boolean }) => {
  const database = requireDatabase();
  const currentDate = today();
  database.runQuery('INSERT OR IGNORE INTO task_instances (task_id, scheduled_date) VALUES (?, ?)', [id, currentDate]);
  database.runQuery('UPDATE task_instances SET completed = ?, completed_at = ? WHERE task_id = ? AND scheduled_date = ?', [completed ? 1 : 0, completed ? new Date().toISOString() : null, id, currentDate]);
  return true;
});

ipcMain.handle('tasks:remove', (_, id: number) => {
  if (!Number.isInteger(id)) throw new Error('Invalid task');
  requireDatabase().runQuery('DELETE FROM tasks WHERE id = ?', [id]);
  return true;
});

ipcMain.handle('pomodoro:finish', (_, session: { taskId: number | null; startTime: string; duration: number; type: string }) => {
  if (!['work', 'short_break', 'long_break'].includes(session.type) || !Number.isInteger(session.duration) || session.duration < 1) {
    throw new Error('Invalid Pomodoro session');
  }
  const database = requireDatabase();
  database.runQuery(
    'INSERT INTO pomodoro_sessions (task_id, start_time, end_time, duration, type) VALUES (?, ?, ?, ?, ?)',
    [session.taskId, session.startTime, new Date().toISOString(), session.duration, session.type]
  );
  return true;
});

ipcMain.handle('pomodoro:history', () => requireDatabase().all(`
  SELECT id, task_id AS taskId, start_time AS startTime,
    end_time AS endTime, duration, type
  FROM pomodoro_sessions ORDER BY start_time DESC LIMIT 12
`));

function validateCalendarEvent(event: { title: string; startTime: string; endTime: string }) {
  if (!event.title.trim()) throw new Error('An event title is required');
  if (!event.startTime || !event.endTime || event.startTime >= event.endTime) throw new Error('Event end must be after its start');
}

ipcMain.handle('calendar:list', () => requireDatabase().all(`
  SELECT id, title, description, start_time AS startTime, end_time AS endTime, all_day AS allDay, COALESCE(reminder_minutes, 10) AS reminderMinutes
  FROM calendar_events ORDER BY start_time ASC
`));

ipcMain.handle('calendar:create', (_, event) => {
  validateCalendarEvent(event);
  const database = requireDatabase();
  database.runQuery('INSERT INTO calendar_events (title, description, start_time, end_time, all_day, reminder_minutes) VALUES (?, ?, ?, ?, ?, ?)', [event.title.trim(), event.description?.trim() || null, event.startTime, event.endTime, event.allDay ? 1 : 0, event.reminderMinutes]);
  return database.one('SELECT id, title, description, start_time AS startTime, end_time AS endTime, all_day AS allDay, reminder_minutes AS reminderMinutes FROM calendar_events WHERE id = last_insert_rowid()');
});

ipcMain.handle('calendar:update', (_, event) => {
  validateCalendarEvent(event);
  const database = requireDatabase();
  database.runQuery('UPDATE calendar_events SET title = ?, description = ?, start_time = ?, end_time = ?, all_day = ?, reminder_minutes = ? WHERE id = ?', [event.title.trim(), event.description?.trim() || null, event.startTime, event.endTime, event.allDay ? 1 : 0, event.reminderMinutes, event.id]);
  return database.one('SELECT id, title, description, start_time AS startTime, end_time AS endTime, all_day AS allDay, reminder_minutes AS reminderMinutes FROM calendar_events WHERE id = ?', [event.id]);
});

ipcMain.handle('calendar:remove', (_, id: number) => {
  if (!Number.isInteger(id)) throw new Error('Invalid calendar event');
  requireDatabase().runQuery('DELETE FROM calendar_events WHERE id = ?', [id]);
  return true;
});

ipcMain.handle('focus:status', () => focusController.status());

ipcMain.handle('focus:start', async (_, reason: string) => {
  const database = requireDatabase();
  const state = await focusController.enable(reason || 'Manual focus session');
  if (activeFocusAttemptId === null) {
    database.runQuery('INSERT INTO focus_attempts (start_time, success) VALUES (?, NULL)', [new Date().toISOString()]);
    activeFocusAttemptId = database.one<{ id: number }>('SELECT id FROM focus_attempts WHERE id = last_insert_rowid()')?.id ?? null;
  }
  return state;
});

ipcMain.handle('focus:stop', async () => {
  const database = requireDatabase();
  const state = await focusController.disable();
  if (activeFocusAttemptId !== null) {
    database.runQuery('UPDATE focus_attempts SET end_time = ?, success = 1 WHERE id = ?', [new Date().toISOString(), activeFocusAttemptId]);
    activeFocusAttemptId = null;
  }
  return state;
});

ipcMain.handle('focus:history', () => requireDatabase().all(`
  SELECT id, start_time AS startTime, end_time AS endTime, success
  FROM focus_attempts ORDER BY start_time DESC LIMIT 10
`));

ipcMain.handle('dashboard:summary', () => {
  const database = requireDatabase();
  const currentDate = today();
  const metrics = database.one<{ completedToday: number; tasksToday: number; pomodorosToday: number; focusMinutesToday: number }>(`
    SELECT
      (SELECT COUNT(*) FROM task_instances WHERE scheduled_date = ? AND completed = 1) AS completedToday,
      (SELECT COUNT(*) FROM task_instances WHERE scheduled_date = ?) AS tasksToday,
      (SELECT COUNT(*) FROM pomodoro_sessions WHERE date(start_time) = ? AND type = 'work') AS pomodorosToday,
      (SELECT COALESCE(SUM(duration), 0) / 60 FROM pomodoro_sessions WHERE date(start_time) = ? AND type = 'work') AS focusMinutesToday
  `, [currentDate, currentDate, currentDate, currentDate]);
  const weeklyCompleted = Array.from({ length: 7 }, (_, offset) => {
    const date = new Date(`${currentDate}T00:00:00Z`);
    date.setUTCDate(date.getUTCDate() - (6 - offset));
    const dateKey = date.toISOString().slice(0, 10);
    const count = database.one<{ count: number }>('SELECT COUNT(*) AS count FROM task_instances WHERE scheduled_date = ? AND completed = 1', [dateKey])?.count ?? 0;
    return { date: dateKey, label: date.toLocaleDateString(undefined, { weekday: 'short' }), count };
  });
  const upcomingEvents = database.all<{ id: number; title: string; startTime: string }>(`SELECT id, title, start_time AS startTime FROM calendar_events WHERE start_time >= ? ORDER BY start_time ASC LIMIT 4`, [`${currentDate}T00:00:00`]);
  let currentStreak = 0;
  const streakDate = new Date(`${currentDate}T00:00:00Z`);
  for (let daysChecked = 0; daysChecked < 366; daysChecked += 1) {
    const dateKey = streakDate.toISOString().slice(0, 10);
    const completed = database.one<{ count: number }>('SELECT COUNT(*) AS count FROM task_instances WHERE scheduled_date = ? AND completed = 1', [dateKey])?.count ?? 0;
    if (!completed) break;
    currentStreak += 1;
    streakDate.setUTCDate(streakDate.getUTCDate() - 1);
  }
  return { ...metrics, currentStreak, weeklyCompleted, upcomingEvents };
});

ipcMain.handle('notes:list', (_, search: string) => {
  const database = requireDatabase();
  const term = `%${String(search ?? '').trim()}%`;
  return database.all(`
    SELECT id, title, content, COALESCE(date, '') AS date, COALESCE(pinned, 0) AS pinned, updated_at AS updatedAt
    FROM notes WHERE title LIKE ? OR content LIKE ? ORDER BY pinned DESC, updated_at DESC
  `, [term, term]);
});

ipcMain.handle('notes:save', (_, note) => {
  if (!note.title.trim() && !note.content.trim()) throw new Error('Write a title or some content first');
  const database = requireDatabase();
  const title = note.title.trim() || 'Untitled note';
  if (note.id) {
    database.runQuery('UPDATE notes SET title = ?, content = ?, date = ?, pinned = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [title, note.content, note.date || null, note.pinned ? 1 : 0, note.id]);
  } else {
    database.runQuery('INSERT INTO notes (title, content, date, pinned) VALUES (?, ?, ?, ?)', [title, note.content, note.date || null, note.pinned ? 1 : 0]);
  }
  return database.one('SELECT id, title, content, COALESCE(date, ?) AS date, COALESCE(pinned, 0) AS pinned, updated_at AS updatedAt FROM notes WHERE id = last_insert_rowid() OR id = ?', [note.date || '', note.id ?? -1]);
});

ipcMain.handle('notes:remove', (_, id: number) => {
  if (!Number.isInteger(id)) throw new Error('Invalid note');
  requireDatabase().runQuery('DELETE FROM notes WHERE id = ?', [id]);
  return true;
});

ipcMain.handle('notes:togglePin', (_, { id, pinned }: { id: number; pinned: boolean }) => {
  requireDatabase().runQuery('UPDATE notes SET pinned = ? WHERE id = ?', [pinned ? 1 : 0, id]);
  return true;
});