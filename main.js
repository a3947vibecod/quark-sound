const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');

let mainWindow;
let vizWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 520,
    height: 780,
    minWidth: 350,
    minHeight: 500,
    resizable: true,
    title: 'Quark Sound',
    icon: path.join(__dirname, 'icon.ico'),
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    },
    autoHideMenuBar: true,
    backgroundColor: '#0d1117'
  });

  mainWindow.setMenuBarVisibility(false);
  mainWindow.loadFile('index.html');
}

function createVizWindow() {
  if (vizWindow && !vizWindow.isDestroyed()) {
    vizWindow.focus();
    return;
  }

  vizWindow = new BrowserWindow({
    width: 500,
    height: 350,
    minWidth: 300,
    minHeight: 200,
    resizable: true,
    title: 'Визуализация',
    icon: path.join(__dirname, 'icon.ico'),
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    },
    autoHideMenuBar: true,
    backgroundColor: '#0c1015',
    frame: true
  });

  vizWindow.setMenuBarVisibility(false);
  vizWindow.loadFile('viz.html');

  vizWindow.on('closed', () => {
    vizWindow = null;
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('viz-closed');
    }
  });
}

ipcMain.on('open-viz-window', () => {
  createVizWindow();
});

ipcMain.on('close-viz-window', () => {
  if (vizWindow && !vizWindow.isDestroyed()) {
    vizWindow.close();
  }
});

ipcMain.on('viz-data', (event, data) => {
  if (vizWindow && !vizWindow.isDestroyed()) {
    vizWindow.webContents.send('viz-data', data);
  }
});

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
