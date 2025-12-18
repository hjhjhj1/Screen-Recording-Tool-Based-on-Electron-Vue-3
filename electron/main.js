import { app, BrowserWindow, ipcMain, Tray, Menu, nativeImage } from 'electron'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

let mainWindow
let tray
let isRecording = false

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
    icon: path.join(__dirname, '../resources/icon.png'),
  })

  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL)
    mainWindow.webContents.openDevTools()
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'))
  }
}

function createTray() {
  const icon = nativeImage.createFromPath(path.join(__dirname, '../resources/icon.png'))
  tray = new Tray(icon)

  const contextMenu = Menu.buildFromTemplate([
    { label: '显示主窗口', click: () => mainWindow.show() },
    { label: '开始录制', click: () => mainWindow.webContents.send('tray:start-recording'), enabled: !isRecording },
    { label: '暂停录制', click: () => mainWindow.webContents.send('tray:pause-recording'), enabled: isRecording },
    { label: '停止录制', click: () => mainWindow.webContents.send('tray:stop-recording'), enabled: isRecording },
    { type: 'separator' },
    { label: '退出', click: () => app.quit() },
  ])

  tray.setToolTip('屏幕录制工具')
  tray.setContextMenu(contextMenu)
  tray.on('double-click', () => mainWindow.show())
}

app.whenReady().then(() => {
  createWindow()
  createTray()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    }
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

ipcMain.on('recording:status-changed', (event, status) => {
  isRecording = status
  const contextMenu = Menu.buildFromTemplate([
    { label: '显示主窗口', click: () => mainWindow.show() },
    { label: '开始录制', click: () => mainWindow.webContents.send('tray:start-recording'), enabled: !isRecording },
    { label: '暂停录制', click: () => mainWindow.webContents.send('tray:pause-recording'), enabled: isRecording },
    { label: '停止录制', click: () => mainWindow.webContents.send('tray:stop-recording'), enabled: isRecording },
    { type: 'separator' },
    { label: '退出', click: () => app.quit() },
  ])
  tray.setContextMenu(contextMenu)
})

ipcMain.on('window:hide', () => {
  mainWindow.hide()
})

ipcMain.on('window:show', () => {
  mainWindow.show()
})
