import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('electronAPI', {
  onTrayStartRecording: (callback) => ipcRenderer.on('tray:start-recording', callback),
  onTrayPauseRecording: (callback) => ipcRenderer.on('tray:pause-recording', callback),
  onTrayStopRecording: (callback) => ipcRenderer.on('tray:stop-recording', callback),
  setRecordingStatus: (status) => ipcRenderer.send('recording:status-changed', status),
  hideWindow: () => ipcRenderer.send('window:hide'),
  showWindow: () => ipcRenderer.send('window:show'),
})
