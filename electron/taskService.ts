import { DatabaseService } from "./database";
import { Task, TaskInstance, Subtask, Category, RecurrenceRule } from "../shared/types/task";

export class TaskService {
  private db: DatabaseService;

  constructor(dbService: DatabaseService) {
    this.db = dbService;
  }

  // Task CRUD operations
  async createTask(task: Omit<Task, "id" | "created_at" | "updated_at">): Promise<Task> {
    const db = this.db.getInstance();
    const result = db.prepare(`
      INSERT INTO tasks (title, description, category_id, priority, recurrence_rule_id)
      VALUES (?, ?, ?, ?, ?)
    `).run(
      task.title,
      task.description ?? null,
      task.category_id ?? null,
      task.priority,
      task.recurrence_rule_id ?? null
    );

    const id = Number(result.lastInsertRowid);
    const now = new Date().toISOString();
    const createdTask: Task = {
      id,
      ...task,
      category_id: task.category_id ?? null,
      recurrence_rule_id: task.recurrence_rule_id ?? null,
      completed: false,
      created_at: now,
      updated_at: now
    };

    return createdTask;
  }

  getTask(id: number): Task | null {
    const db = this.db.getInstance();
    const row = db.prepare(`
      SELECT * FROM tasks WHERE id = ?
    `).get(id) as any;

    if (!row) {
      return null;
    }

    return {
      id: Number(row.id),
      title: row.title,
      description: row.description,
      category_id: row.category_id ?? null,
      priority: row.priority as "high" | "medium" | "low",
      recurrence_rule_id: row.recurrence_rule_id ?? null,
      completed: !!row.completed,
      created_at: row.created_at,
      updated_at: row.updated_at
    };
  }

  getTasks(): Task[] {
    const db = this.db.getInstance();
    const rows = db.prepare(`
      SELECT * FROM tasks ORDER BY created_at DESC
    `).all() as any[];

    return rows.map(row => ({
      id: Number(row.id),
      title: row.title,
      description: row.description,
      category_id: row.category_id ?? null,
      priority: row.priority as "high" | "medium" | "low",
      recurrence_rule_id: row.recurrence_rule_id ?? null,
      completed: !!row.completed,
      created_at: row.created_at,
      updated_at: row.updated_at
    }));
  }

  updateTask(id: number, updates: Partial<Omit<Task, "id" | "created_at" | "updated_at">>): boolean {
    const db = this.db.getInstance();
    const fields: string[] = [];
    const values: any[] = [];

    if (updates.title !== undefined) {
      fields.push("title = ?");
      values.push(updates.title);
    }
    if (updates.description !== undefined) {
      fields.push("description = ?");
      values.push(updates.description ?? null);
    }
    if (updates.category_id !== undefined) {
      fields.push("category_id = ?");
      values.push(updates.category_id ?? null);
    }
    if (updates.priority !== undefined) {
      fields.push("priority = ?");
      values.push(updates.priority);
    }
    if (updates.recurrence_rule_id !== undefined) {
      fields.push("recurrence_rule_id = ?");
      values.push(updates.recurrence_rule_id ?? null);
    }
    if (updates.completed !== undefined) {
      fields.push("completed = ?");
      values.push(updates.completed ? 1 : 0);
    }

    if (fields.length === 0) {
      return false;
    }

    fields.push("updated_at = ?");
    values.push(new Date().toISOString());
    values.push(id);

    const sql = `UPDATE tasks SET ${fields.join(", ")} WHERE id = ?`;
    const result = db.prepare(sql).run(...values);

    return result.changes > 0;
  }

  deleteTask(id: number): boolean {
    const db = this.db.getInstance();
    const result = db.prepare("DELETE FROM tasks WHERE id = ?").run(id);
    return result.changes > 0;
  }

  // Recurrence and task instance methods
  private getRecurrenceRule(ruleId: number): RecurrenceRule | null {
    const db = this.db.getInstance();
    const row = db.prepare(`
      SELECT * FROM recurrence_rules WHERE id = ?
    `).get(ruleId) as any;
    if (!row) return null;
    return {
      id: Number(row.id),
      title: row.title,
      frequency: row.frequency as "daily" | "weekly" | "monthly" | "yearly",
      interval: Number(row.interval),
      weekdays: row.weekdays !== null ? Number(row.weekdays) : null,
      month_days: row.month_days !== null ? Number(row.month_days) : null,
      end_date: row.end_date ?? null,
      created_at: row.created_at
    };
  }

  /**
   * Checks if a recurring task is scheduled on a given date.
   * @param task The task definition (must have recurrence_rule_id set)
   * @param date The date to check (as string in YYYY-MM-DD format)
   * @returns true if the task is scheduled on that date
   */
  isTaskScheduledOnDate(task: Task, date: string): boolean {
    if (!task.recurrence_rule_id) {
      // Non-recurring tasks are not scheduled via this method (they are just the task itself)
      return false;
    }

    const rule = this.getRecurrenceRule(task.recurrence_rule_id);
    if (!rule) return false;

    // Check end date
    if (rule.end_date && date > rule.end_date) {
      return false;
    }

    const [year, month, day] = date.split("-").map(Number);
    const dateObj = new Date(year, month - 1, day);
    const dayOfWeek = dateObj.getDay(); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday

    switch (rule.frequency) {
      case "daily":
        return true;
      case "weekly":
        // weekdays bitmask: 1=Mon, 2=Tue, 4=Wed, 8=Thu, 16=Fri, 32=Sat, 64=Sun
        // We need to convert dayOfWeek (0-6, where 0 is Sunday) to our bitmask.
        // Our bitmask: Monday is 1 (bit 0), Tuesday is 2 (bit 1), ..., Sunday is 64 (bit 6)
        // So we shift: bit position = (dayOfWeek + 6) % 7  (so that Sunday becomes bit 6, Monday bit 0, etc.)
        const bitPos = (dayOfWeek + 6) % 7;
        const mask = 1 << bitPos;
        return ((rule.weekdays ?? 0) & mask) !== 0;
      case "monthly":
        // month_days bitmask: each bit represents a day of the month (1-based)
        // We don't support monthly recurrence in detail yet, but we can check the day of month.
        const dayOfMonth = dateObj.getDate();
        const monthDayMask = 1 << (dayOfMonth - 1);
        return ((rule.month_days ?? 0) & monthDayMask) !== 0;
      case "yearly":
        // TODO: implement yearly recurrence
        return false;
      default:
        return false;
    }
  }

  /**
   * Generates a task instance for a given task and date if the task is scheduled on that date.
   * Returns null if the task is not scheduled on that date.
   * Does not create the instance in the database; it returns the instance object.
   */
  generateTaskInstanceForDate(task: Task, date: string): TaskInstance | null {
    if (!this.isTaskScheduledOnDate(task, date)) {
      return null;
    }

    // We don't actually create the instance here; we just return what it would look like.
    // The caller can then insert it into the database if needed.
    return {
      id: 0, // placeholder, will be set when inserted
      task_id: task.id,
      scheduled_date: date,
      completed: false,
      completed_at: null,
      notes: null,
      created_at: new Date().toISOString()
    };
  }

  /**
   * Creates task instances for a given task over a date range (inclusive).
   * This will insert instances for each date in the range where the task is scheduled.
   * @param task The task definition
   * @param startDate Inclusive start date (YYYY-MM-DD)
   * @param endDate Inclusive end date (YYYY-MM-DD)
   * @returns Array of created task instances (with IDs from the database)
   */
  createTaskInstancesInRange(task: Task, startDate: string, endDate: string): TaskInstance[] {
    const db = this.db.getInstance();
    const instances: TaskInstance[] = [];

    // We'll iterate each day from startDate to endDate
    const current = new Date(startDate);
    const end = new Date(endDate);
    while (current <= end) {
      const dateStr = current.toISOString().split("T")[0];
      if (this.isTaskScheduledOnDate(task, dateStr)) {
        // Check if an instance already exists for this task and date
        const existing = db.prepare(`
          SELECT * FROM task_instances WHERE task_id = ? AND scheduled_date = ?
        `).get(task.id, dateStr) as any;
        if (!existing) {
          const result = db.prepare(`
            INSERT INTO task_instances (task_id, scheduled_date)
            VALUES (?, ?)
          `).run(task.id, dateStr);
          const id = Number(result.lastInsertRowid);
          instances.push({
            id,
            task_id: task.id,
            scheduled_date: dateStr,
            completed: false,
            completed_at: null,
            notes: null,
            created_at: new Date().toISOString()
          });
        }
      }
      // Move to next day
      current.setDate(current.getDate() + 1);
    }

    return instances;
  }

  /**
   * Marks a task instance as completed.
   * @param instanceId The ID of the task instance to complete
   * @param notes Optional notes to add to the instance
   * @returns The updated task instance
   */
  completeTaskInstance(instanceId: number, notes?: string): TaskInstance | null {
    const db = this.db.getInstance();
    const now = new Date().toISOString();
    const result = db.prepare(`
      UPDATE task_instances
      SET completed = 1, completed_at = ?, notes = COALESCE(?, notes)
      WHERE id = ?
    `).run(now, notes ?? null, instanceId);

    if (result.changes === 0) {
      return null;
    }

    const row = db.prepare(`
      SELECT * FROM task_instances WHERE id = ?
    `).get(instanceId) as any;
    return {
      id: Number(row.id),
      task_id: Number(row.task_id),
      scheduled_date: row.scheduled_date,
      completed: !!row.completed,
      completed_at: row.completed_at ?? null,
      notes: row.notes ?? null,
      created_at: row.created_at
    };
  }

  /**
   * Gets the streak of completed occurrences for a task.
   * The streak is the number of consecutive days (up to today) where the task was scheduled and completed.
   * Non-scheduled days break the streak.
   * @param task The task definition
   * @param asOfDate Optional date to calculate streak as of (defaults to today)
   * @returns The streak count
   */
  getTaskStreak(task: Task, asOfDate?: string): number {
    const db = this.db.getInstance();
    const today = asOfDate ?? new Date().toISOString().split("T")[0];

    // We'll look backwards from today until we find a day where the task was scheduled but not completed.
    let streak = 0;
    let currentDate = new Date(today);
    while (true) {
      const dateStr = currentDate.toISOString().split("T")[0];
      // Check if the task is scheduled on this date
      if (!this.isTaskScheduledOnDate(task, dateStr)) {
        // Not scheduled, streak breaks
        break;
      }
      // Check if there is an instance for this date and if it's completed
      const instance = db.prepare(`
        SELECT completed FROM task_instances
        WHERE task_id = ? AND scheduled_date = ?
      `).get(task.id, dateStr) as any;
      if (!instance || !instance.completed) {
        // Either no instance (missed) or not completed, streak breaks
        break;
      }
      // Completed and scheduled, increment streak and move to previous day
      streak++;
      currentDate.setDate(currentDate.getDate() - 1);
    }

    return streak;
  }

  // TODO: Add methods for subtasks
}
