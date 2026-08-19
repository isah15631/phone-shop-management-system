const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electron', {
  // Expose any native functionality here if needed
  platform: process.platform,
});
