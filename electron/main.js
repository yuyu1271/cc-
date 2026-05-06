const { app, BrowserWindow, ipcMain, Notification } = require('electron')
const path = require('path')
const Store = require('electron-store')

const store = new Store()

let mainWindow

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 320,
    height: 420,
    resizable: false,
    frame: false,
    transparent: false,
    backgroundColor: '#1a1a2e',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  })

  const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173')
    mainWindow.webContents.openDevTools({ mode: 'detach' })
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'))
  }
}

app.whenReady().then(() => {
  createWindow()
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow()
  }
})

ipcMain.handle('get-settings', () => {
  return store.get('settings', {
    focusDuration: 25,
    shortBreakDuration: 5,
    longBreakDuration: 15,
    longBreakInterval: 4
  })
})

ipcMain.handle('save-settings', (event, settings) => {
  store.set('settings', settings)
  return true
})

ipcMain.handle('get-today-count', () => {
  const today = new Date().toDateString()
  const data = store.get('dailyData', {})
  return data[today] || 0
})

ipcMain.handle('increment-today-count', () => {
  const today = new Date().toDateString()
  const data = store.get('dailyData', {})
  data[today] = (data[today] || 0) + 1
  store.set('dailyData', data)
  return data[today]
})

ipcMain.handle('show-notification', (event, title, body) => {
  if (Notification.isSupported()) {
    new Notification({ title, body }).show()
  }
  return true
})

ipcMain.handle('minimize-window', () => {
  if (mainWindow) mainWindow.minimize()
})

ipcMain.handle('close-window', () => {
  if (mainWindow) mainWindow.close()
})