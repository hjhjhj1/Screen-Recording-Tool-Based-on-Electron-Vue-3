const { contextBridge, ipcRenderer } = require('electron')

// 暴露 API 给渲染进程
contextBridge.exposeInMainWorld('electronAPI', {
  // 获取系统信息
  getSystemInfo: () => ipcRenderer.invoke('get-system-info'),
  
  // 显示主窗口
  showMainWindow: () => ipcRenderer.send('show-main-window'),
  
  // 隐藏主窗口
  hideMainWindow: () => ipcRenderer.send('hide-main-window'),
  
  // 录制控制
  onStartRecording: (callback) => ipcRenderer.on('start-recording', callback),
  onStopRecording: (callback) => ipcRenderer.on('stop-recording', callback),
  
  // 移除监听器
  removeListener: (channel, callback) => ipcRenderer.removeListener(channel, callback)
})
