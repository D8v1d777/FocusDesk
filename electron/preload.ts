import { contextBridge, ipcRenderer } from 'electron';

// Expose protected methods that allow the renderer process to use
// the IPC renderer without exposing the entire object
contextBridge.exposeInMainWorld('focusDesk', {
  ping: () => ipcRenderer.invoke('ping'),
  // Add more IPC methods here as needed
});

// Example of exposing a version
contextBridge.exposeInMainWorld('version', () => process.versions.node);