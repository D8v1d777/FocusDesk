export interface FocusDeskAPI {
  auth: {
    login: (credentials: { username: string; password: string }) => Promise<boolean>;
    check: () => Promise<boolean>;
    logout: () => Promise<boolean>;
  };
  timetable: {
    list: () => Promise<TimetableSlot[]>;
    create: (slot: TimetableSlotInput) => Promise<TimetableSlot>;
    update: (slot: TimetableSlotInput & { id: number }) => Promise<TimetableSlot>;
    remove: (id: number) => Promise<boolean>;
  };
  tasks: {
    list: () => Promise<TaskSummary[]>;
    create: (task: TaskInput) => Promise<TaskSummary>;
    toggleToday: (id: number, completed: boolean) => Promise<boolean>;
    remove: (id: number) => Promise<boolean>;
  };
  pomodoro: {
    finish: (session: PomodoroSessionInput) => Promise<boolean>;
    history: () => Promise<PomodoroSession[]>;
  };
  calendar: {
    list: () => Promise<CalendarEvent[]>;
    create: (event: CalendarEventInput) => Promise<CalendarEvent>;
    update: (event: CalendarEventInput & { id: number }) => Promise<CalendarEvent>;
    remove: (id: number) => Promise<boolean>;
  };
  focus: {
    status: () => Promise<FocusState>;
    start: (reason: string) => Promise<FocusState>;
    stop: () => Promise<FocusState>;
    history: () => Promise<FocusAttempt[]>;
  };
  dashboard: {
    summary: () => Promise<DashboardSummary>;
  };
  notes: {
    list: (search: string) => Promise<Note[]>;
    save: (note: NoteInput & { id?: number }) => Promise<Note>;
    remove: (id: number) => Promise<boolean>;
    togglePin: (id: number, pinned: boolean) => Promise<boolean>;
  };
  // Add other IPC methods here as needed
}

export interface TimetableSlotInput {
  title: string;
  startTime: string;
  endTime: string;
  weekdays: number;
  color: string;
}

export interface TimetableSlot extends TimetableSlotInput {
  id: number;
}

export interface TaskInput {
  title: string;
  priority: 'high' | 'medium' | 'low';
  frequency: 'once' | 'daily' | 'weekly';
  weekdays: number;
  interval: number;
  endDate: string;
}

export interface TaskSummary extends TaskInput {
  id: number;
  completedToday: boolean;
  streak: number;
}

export interface PomodoroSessionInput {
  taskId: number | null;
  startTime: string;
  duration: number;
  type: 'work' | 'short_break' | 'long_break';
}

export interface PomodoroSession extends PomodoroSessionInput {
  id: number;
  endTime: string;
}

export interface CalendarEventInput {
  title: string;
  description: string;
  startTime: string;
  endTime: string;
  allDay: boolean;
  reminderMinutes: number;
}

export interface CalendarEvent extends CalendarEventInput {
  id: number;
}

export interface FocusState {
  active: boolean;
  nativeAvailable: boolean;
  message: string;
}

export interface FocusAttempt {
  id: number;
  startTime: string;
  endTime: string | null;
  success: boolean | null;
}

export interface DashboardSummary {
  completedToday: number;
  tasksToday: number;
  pomodorosToday: number;
  focusMinutesToday: number;
  currentStreak: number;
  weeklyCompleted: { date: string; label: string; count: number }[];
  upcomingEvents: { id: number; title: string; startTime: string }[];
}

export interface NoteInput {
  title: string;
  content: string;
  date: string;
  pinned: boolean;
}

export interface Note extends NoteInput {
  id: number;
  updatedAt: string;
}

declare global {
  interface Window {
    focusDesk: FocusDeskAPI;
  }
}
