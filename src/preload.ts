import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('api', {
  request: (opts: {
    method: string;
    url: string;
    headers: Record<string, string>;
    body?: string;
  }) => ipcRenderer.invoke('http-request', opts),
});
