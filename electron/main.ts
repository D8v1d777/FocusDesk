import { app, BrowserWindow, ipcMain } from 'electron';
import { join } from 'path';
import { initSqlJsInstance, createDatabaseService } from './database';
import { validateCredentials, isSessionActive, logout } from './auth';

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
    mainWindow.loadFile(join(__dirname, '../../dist/index.html'));
  }

  return mainWindow;
}

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
app.whenReady().then(async () => {
  // Initialize sql.js WASM module first
  await initSqlJsInstance();
  
  // Create database service and apply migrations
  const dbService = createDatabaseService(app);
  try {
    dbService.applyMigrations();
    console.log('Database initialized and migrations applied at:', dbService.getPath());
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