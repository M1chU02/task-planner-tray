
const { app, BrowserWindow, Menu, Tray, nativeImage } = require('electron');
const path = require('path');

let tray = null;
let win = null;

const isWindows = process.platform === 'win32';

function createWindow () {
  win = new BrowserWindow({
    width: 420,
    height: 620,
    show: false, // show only when user opens from tray
    resizable: false,
    fullscreenable: false,
    titleBarStyle: 'hiddenInset',
    backgroundColor: '#0b0f12',
    webPreferences: {
      contextIsolation: true,
      sandbox: true
    }
  });

  win.loadFile(path.join(__dirname, 'renderer', 'index.html'));
  win.on('close', (event) => {
    // Hide instead of closing, so the app keeps living in tray
    if (!app.isQuiting) {
      event.preventDefault();
      win.hide();
    }
    return false;
  });
}

function toggleWindow() {
  if (!win) return;
  if (win.isVisible()) {
    win.hide();
  } else {
    win.show();
    win.focus();
  }
}

app.whenReady().then(() => {
  createWindow();

  const iconPath = path.join(__dirname, 'assets', isWindows ? 'icon.png' : 'iconTemplate.png');
  const trayIcon = nativeImage.createFromPath(iconPath);
  tray = new Tray(trayIcon);

  const contextMenu = Menu.buildFromTemplate([
    { label: 'Open Task Planner', click: () => { toggleWindow(); } },
    { type: 'separator' },
    { label: 'Quit', click: () => { app.isQuiting = true; app.quit(); } }
  ]);
  tray.setToolTip('Task Planner');
  tray.setContextMenu(contextMenu);

  // Left click toggles window
  tray.on('click', () => toggleWindow());

  // Start hidden; live in tray
  if (process.platform === 'darwin') app.dock.hide();
});

// Keep running in background
app.on('window-all-closed', (e) => {
  // Do nothing so app stays active in tray across platforms
  e.preventDefault();
});

// Auto-start on login (optional: comment out if not desired)
app.setLoginItemSettings({
  openAtLogin: false // set to true if you want it to auto-start
});
