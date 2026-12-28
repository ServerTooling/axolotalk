'use strict';
// Shows the games in web/ in their own window on Windows, Mac and Linux.
const { app, BrowserWindow, Menu, session } = require('electron');
const path = require('path');

const smokeTest = process.argv.includes('--smoke-test'); // used by the build pipeline
if (process.platform === 'linux') app.commandLine.appendSwitch('enable-speech-dispatcher'); // the Linux system voice

function open() {
  const win = new BrowserWindow({
    width: 480, height: 860, minWidth: 340, minHeight: 560,
    title: 'Axolotalk', backgroundColor: '#0b8a97', autoHideMenuBar: true, show: !smokeTest,
  });
  win.webContents.on('will-navigate', e => e.preventDefault());
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.loadFile(path.join(__dirname, 'web', 'index.html'));
  if (smokeTest) win.webContents.once('did-finish-load', async () => {
    const topics = await win.webContents.executeJavaScript("document.querySelectorAll('.topic').length").catch(() => 0);
    console.log(`smoke test: ${topics} topics on the home screen`);
    app.exit(topics === 8 ? 0 : 1);
  });
}

if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => { const w = BrowserWindow.getAllWindows()[0]; if (w) { if (w.isMinimized()) w.restore(); w.focus(); } });
  app.whenReady().then(() => {
    if (process.platform !== 'darwin') Menu.setApplicationMenu(null);
    // The app needs no internet and no device permissions, so refuse both.
    session.defaultSession.webRequest.onBeforeRequest({ urls: ['http://*/*', 'https://*/*', 'ws://*/*', 'wss://*/*'] }, (_, done) => done({ cancel: true }));
    session.defaultSession.setPermissionRequestHandler((_, __, done) => done(false));
    open();
    app.on('activate', () => { if (!BrowserWindow.getAllWindows().length) open(); });
    if (smokeTest) setTimeout(() => app.exit(2), 45000);
  });
  app.on('window-all-closed', () => app.quit());
}
