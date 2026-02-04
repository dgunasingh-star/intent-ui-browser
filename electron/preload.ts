import { contextBridge, ipcRenderer } from 'electron'

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  // Window controls
  window: {
    minimize: () => ipcRenderer.invoke('window:minimize'),
    maximize: () => ipcRenderer.invoke('window:maximize'),
    close: () => ipcRenderer.invoke('window:close'),
    isMaximized: () => ipcRenderer.invoke('window:isMaximized'),
  },

  // Future: Voice API
  // voice: {
  //   start: () => ipcRenderer.invoke('voice:start'),
  //   stop: () => ipcRenderer.invoke('voice:stop'),
  //   onTranscript: (callback) => ipcRenderer.on('voice:transcript', callback),
  // },

  // Future: MCP Client
  // mcp: {
  //   call: (tool, params) => ipcRenderer.invoke('mcp:call', tool, params),
  // },
})

// Type declarations for the exposed API
declare global {
  interface Window {
    electronAPI: {
      window: {
        minimize: () => Promise<void>
        maximize: () => Promise<void>
        close: () => Promise<void>
        isMaximized: () => Promise<boolean>
      }
    }
  }
}
