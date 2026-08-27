import { Notification } from 'electron';
import { DatabaseService } from '../database';

export function startCalendarReminderScheduler(database: DatabaseService): () => void {
  const notified = new Set<number>();
  const check = () => {
    const now = Date.now();
    const events = database.all<{ id: number; title: string; startTime: string; reminderMinutes: number }>(`
      SELECT id, title, start_time AS startTime, COALESCE(reminder_minutes, 10) AS reminderMinutes
      FROM calendar_events WHERE start_time >= datetime('now', '-1 minute') AND start_time <= datetime('now', '+24 hours')
    `);
    for (const event of events) {
      const start = new Date(event.startTime).getTime();
      const reminderAt = start - event.reminderMinutes * 60 * 1000;
      if (now >= reminderAt && now < start + 60 * 1000 && !notified.has(event.id)) {
        new Notification({ title: 'FocusDesk reminder', body: `${event.title} starts soon` }).show();
        notified.add(event.id);
      }
    }
  };
  check();
  const timer = setInterval(check, 30_000);
  return () => clearInterval(timer);
}