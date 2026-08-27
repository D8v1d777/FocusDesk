import { contextBridge, ipcRenderer } from 'electron';

// Expose protected methods that allow the renderer process to use
// the IPC renderer without exposing the entire object
contextBridge.exposeInMainWorld('focusDesk', {
  ping: () => ipcRenderer.invoke('ping'),
  auth: {
    login: (credentials: any) => ipcRenderer.invoke('auth:login', credentials),
    check: () => ipcRenderer.invoke('auth:check'),
    logout: () => ipcRenderer.invoke('auth:logout'),
  }
  // Add more IPC methods here as needed
});

// Example of exposing a version
contextBridge.exposeInMainWorld('version', () => process.versions.node);