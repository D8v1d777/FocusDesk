import { contextBridge, ipcRenderer } from 'electron';

// Expose protected methods that allow the renderer process to use
// the IPC renderer without exposing the entire object
contextBridge.exposeInMainWorld('focusDesk', {
  ping: () => ipcRenderer.invoke('ping'),
  auth: {
    login: (credentials: { username: string; password: string }) => ipcRenderer.invoke('auth:login', credentials),
    check: () => ipcRenderer.invoke('auth:check'),
    logout: () => ipcRenderer.invoke('auth:logout'),
  },
  timetable: {
    list: () => ipcRenderer.invoke('timetable:list'),
    create: (slot: { title: string; startTime: string; endTime: string; weekdays: number; color: string }) =>
      ipcRenderer.invoke('timetable:create', slot),
    update: (slot: { id: number; title: string; startTime: string; endTime: string; weekdays: number; color: string }) =>
      ipcRenderer.invoke('timetable:update', slot),
    remove: (id: number) => ipcRenderer.invoke('timetable:remove', id),
  },
  tasks: {
    list: () => ipcRenderer.invoke('tasks:list'),
    create: (task: { title: string; priority: 'high' | 'medium' | 'low'; frequency: 'once' | 'daily' | 'weekly'; weekdays: number; interval: number; endDate: string }) =>
      ipcRenderer.invoke('tasks:create', task),
    toggleToday: (id: number, completed: boolean) => ipcRenderer.invoke('tasks:toggleToday', { id, completed }),
    remove: (id: number) => ipcRenderer.invoke('tasks:remove', id),
  },
  pomodoro: {
    finish: (session: { taskId: number | null; startTime: string; duration: number; type: 'work' | 'short_break' | 'long_break' }) => ipcRenderer.invoke('pomodoro:finish', session),
    history: () => ipcRenderer.invoke('pomodoro:history'),
  },
  calendar: {
    list: () => ipcRenderer.invoke('calendar:list'),
    create: (event: { title: string; description: string; startTime: string; endTime: string; allDay: boolean; reminderMinutes: number }) => ipcRenderer.invoke('calendar:create', event),
    update: (event: { id: number; title: string; description: string; startTime: string; endTime: string; allDay: boolean; reminderMinutes: number }) => ipcRenderer.invoke('calendar:update', event),
    remove: (id: number) => ipcRenderer.invoke('calendar:remove', id),
  },
  focus: {
    status: () => ipcRenderer.invoke('focus:status'),
    start: (reason: string) => ipcRenderer.invoke('focus:start', reason),
    stop: () => ipcRenderer.invoke('focus:stop'),
    history: () => ipcRenderer.invoke('focus:history'),
  },
  dashboard: {
    summary: () => ipcRenderer.invoke('dashboard:summary'),
  },
  notes: {
    list: (search: string) => ipcRenderer.invoke('notes:list', search),
    save: (note: { id?: number; title: string; content: string; date: string; pinned: boolean }) => ipcRenderer.invoke('notes:save', note),
    remove: (id: number) => ipcRenderer.invoke('notes:remove', id),
    togglePin: (id: number, pinned: boolean) => ipcRenderer.invoke('notes:togglePin', { id, pinned }),
  }
  // Add more IPC methods here as needed
});

// Example of exposing a version
contextBridge.exposeInMainWorld('version', () => process.versions.node);