import { app, BrowserWindow, Menu, Tray, ipcMain } from 'electron'
import path from 'path'
import os from 'os'

let mainWindow
let tray
let isQuitting = false

// 创建主窗口
const createWindow = () => {
  // 尝试不同的preload.js路径
  const preloadPaths = [
    path.join(__dirname, 'preload.js'),
    path.join(__dirname, '../electron/preload.js')
  ]

  // 找到存在的preload.js路径
  let preloadPath = null
  for (const p of preloadPaths) {
    if (require('fs').existsSync(p)) {
      preloadPath = p
      console.log('找到preload.js文件:', p)
      break
    }
  }

  mainWindow = new BrowserWindow({
    width: 900,
    height: 700,
    webPreferences: {
      preload: preloadPath, // 使用找到的路径，如果不存在则不使用preload
      contextIsolation: true,
      nodeIntegration: false
    }
  })

  if (!preloadPath) {
    console.warn('未找到preload.js文件，将不加载preload脚本')
  }

  // 加载应用
  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL)
    mainWindow.webContents.openDevTools()
  } else {
    // 添加错误处理和调试信息
    console.log('正在加载文件:', path.join(__dirname, '../dist/index.html'))
    console.log('__dirname:', __dirname)

    // 监听渲染进程错误
    mainWindow.webContents.on('did-fail-load', (event, errorCode, errorDescription, validatedURL, isMainFrame) => {
      console.error('加载失败:', errorCode, errorDescription, validatedURL, isMainFrame)
    })

    // 监听控制台消息
    mainWindow.webContents.on('console-message', (event, level, message, line, sourceId) => {
      console.log(`渲染进程日志 (${level}): ${message} (${sourceId}:${line})`)
    })

    // 加载HTML文件
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'))

    // 强制打开开发者工具以便调试
    mainWindow.webContents.openDevTools()
  }

  // 窗口关闭事件
  mainWindow.on('close', (e) => {
    if (!isQuitting) {
      e.preventDefault()
      mainWindow.hide()
    }
  })
}

// 创建系统托盘
const createTray = () => {
  try {
    // 尝试创建系统托盘，如果失败则跳过
    tray = new Tray(path.join(__dirname, '../public/tray.png'))

    const contextMenu = Menu.buildFromTemplate([
      {
        label: '显示主窗口',
        click: () => {
          mainWindow.show()
        }
      },
      {
        label: '开始录制',
        click: () => {
          mainWindow.webContents.send('start-recording')
        }
      },
      {
        label: '停止录制',
        click: () => {
          mainWindow.webContents.send('stop-recording')
        }
      },
      { type: 'separator' },
      {
        label: '退出',
        click: () => {
          isQuitting = true
          app.quit()
        }
      }
    ])

    tray.setToolTip('屏幕录制工具')
    tray.setContextMenu(contextMenu)

    // 双击托盘显示主窗口
    tray.on('double-click', () => {
      mainWindow.show()
    })
  } catch (error) {
    console.error('创建系统托盘失败:', error)
    // 即使系统托盘创建失败，应用程序仍然可以继续运行
  }
}

// 应用就绪事件
app.whenReady().then(() => {
  createWindow()
  // 暂时禁用系统托盘功能，避免图标找不到的问题
  // createTray()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    } else {
      mainWindow.show()
    }
  })
})

// 应用窗口全部关闭事件
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

// 处理 IPC 消息
ipcMain.handle('get-system-info', () => {
  return {
    os: os.type(),
    version: os.release(),
    arch: os.arch()
  }
})

ipcMain.on('show-main-window', () => {
  mainWindow.show()
})

ipcMain.on('hide-main-window', () => {
  mainWindow.hide()
})
