import { app, BrowserWindow, ipcMain, net } from 'electron';
import path from 'node:path';
import started from 'electron-squirrel-startup';

if (started) app.quit();

const createWindow = () => {
  const mainWindow = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 900,
    minHeight: 600,
    titleBarStyle: 'hiddenInset',
    backgroundColor: '#0f0f0f',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  if (MAIN_WINDOW_VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(MAIN_WINDOW_VITE_DEV_SERVER_URL);
  } else {
    mainWindow.loadFile(
      path.join(__dirname, `../renderer/${MAIN_WINDOW_VITE_NAME}/index.html`),
    );
  }
};

// Handle HTTP requests from renderer via IPC (bypasses CORS)
ipcMain.handle('http-request', async (_event, { method, url, headers, body }) => {
  return new Promise((resolve) => {
    const startTime = Date.now();
    try {
      const request = net.request({ method, url });

      if (headers) {
        for (const [key, value] of Object.entries(headers)) {
          if (key && value) request.setHeader(key, value as string);
        }
      }

      request.on('response', (response) => {
        const chunks: Buffer[] = [];
        response.on('data', (chunk) => chunks.push(chunk));
        response.on('end', () => {
          const elapsed = Date.now() - startTime;
          const bodyText = Buffer.concat(chunks).toString('utf-8');
          const responseHeaders: Record<string, string> = {};
          for (const [k, v] of Object.entries(response.headers)) {
            responseHeaders[k] = Array.isArray(v) ? v.join(', ') : (v as string);
          }
          resolve({
            ok: true,
            status: response.statusCode,
            statusText: response.statusMessage,
            headers: responseHeaders,
            body: bodyText,
            elapsed,
          });
        });
        response.on('error', (err) => {
          resolve({ ok: false, error: err.message, elapsed: Date.now() - startTime });
        });
      });

      request.on('error', (err) => {
        resolve({ ok: false, error: err.message, elapsed: Date.now() - startTime });
      });

      if (body) {
        request.write(body);
      }
      request.end();
    } catch (err: any) {
      resolve({ ok: false, error: err.message, elapsed: Date.now() - startTime });
    }
  });
});

app.on('ready', createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
