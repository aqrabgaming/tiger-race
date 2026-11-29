/*
 * سباق النمور — تطبيق ويندوز
 * بيشغّل سيرفر اللعبة داخلياً وبيفتح نافذتين:
 *   1) نافذة الإعدادات (لوحة التحكم)
 *   2) نافذة اللعبة — هي اللي بتلتقطها TikTok LIVE Studio أو OBS (التقاط نافذة)
 */
const { app, BrowserWindow, Menu, shell, dialog } = require('electron');
const path = require('path');
const net = require('net');

// الأغاني بتشتغل بدون ضغطة، والنافذة بتضل تتحرك حتى لو مغطاة أو مصغّرة (مهم للالتقاط)
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
app.commandLine.appendSwitch('disable-renderer-backgrounding');
app.commandLine.appendSwitch('disable-background-timer-throttling');
app.commandLine.appendSwitch('disable-backgrounding-occluded-windows');

if (!app.requestSingleInstanceLock()) { app.quit(); process.exit(0); }

const ICON = path.join(__dirname, '..', 'build', process.platform === 'win32' ? 'icon.ico' : 'icon.png');
let panelWin = null, gameWin = null, port = 3939, quitting = false;

function freePort(preferred) {
  return new Promise((resolve) => {
    const s = net.createServer();
    s.once('error', () => { const s2 = net.createServer(); s2.listen(0, '127.0.0.1', () => { const p = s2.address().port; s2.close(() => resolve(p)); }); });
    s.listen(preferred, '127.0.0.1', () => s.close(() => resolve(preferred)));
  });
}

const common = { icon: ICON, autoHideMenuBar: true, backgroundColor: '#0e0b13', webPreferences: { backgroundThrottling: false, contextIsolation: true } };

function createGame() {
  if (gameWin && !gameWin.isDestroyed()) { gameWin.show(); gameWin.focus(); return gameWin; }
  gameWin = new BrowserWindow({ ...common, title: 'Tiger Race — Game', width: 540, height: 960, minWidth: 270, minHeight: 480, backgroundColor: '#08060c' });
  gameWin.setAspectRatio(9 / 16);
  gameWin.loadURL(`http://127.0.0.1:${port}/overlay`);
  gameWin.on('page-title-updated', (e) => e.preventDefault());   // اسم ثابت حتى تلاقيه بسهولة ببرنامج البث
  gameWin.on('close', (e) => { if (!quitting) { e.preventDefault(); gameWin.hide(); } });  // الإغلاق بيخفيها بس — بترجع من لوحة التحكم
  return gameWin;
}

function createPanel() {
  panelWin = new BrowserWindow({ ...common, title: 'Tiger Race — Settings', width: 1300, height: 880, minWidth: 900, minHeight: 600 });
  panelWin.loadURL(`http://127.0.0.1:${port}/panel`);
  panelWin.on('page-title-updated', (e) => e.preventDefault());
  // زر "فتح واجهة اللعبة" بيظهر نافذة اللعبة، والروابط الخارجية بتفتح بالمتصفح
  panelWin.webContents.setWindowOpenHandler(({ url }) => {
    if (url.includes('/overlay')) { createGame(); return { action: 'deny' }; }
    if (/^https?:/.test(url) && !url.includes('127.0.0.1') && !url.includes('localhost')) shell.openExternal(url);
    return { action: 'deny' };
  });
  panelWin.on('closed', () => { panelWin = null; app.quit(); });  // سكّر الإعدادات = سكّر البرنامج
}

function buildMenu() {
  const tpl = [
    { label: 'Tiger Race', submenu: [
      { label: 'Game window / نافذة اللعبة', accelerator: 'CmdOrCtrl+G', click: () => createGame() },
      { label: 'Settings / الإعدادات', accelerator: 'CmdOrCtrl+E', click: () => panelWin && panelWin.show() },
      { type: 'separator' },
      { label: 'Always on top (game) / اللعبة فوق الكل', type: 'checkbox', click: (m) => gameWin && gameWin.setAlwaysOnTop(m.checked) },
      { label: 'Data folder / مجلد البيانات', click: () => shell.openPath(app.getPath('userData')) },
      { type: 'separator' },
      { role: 'reload' }, { role: 'toggleDevTools' }, { type: 'separator' }, { role: 'quit' }
    ] }
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(tpl));
}

app.whenReady().then(async () => {
  process.env.TIGER_DATA_DIR = path.join(app.getPath('userData'), 'data');
  process.env.NO_OPEN = '1';
  try {
    port = await freePort(3939);
    const server = require('../server.js');
    port = await server.start(port, { openBrowser: false });
  } catch (e) {
    dialog.showErrorBox('Tiger Race', 'Could not start the game server:\n' + (e && e.message ? e.message : e));
    app.quit(); return;
  }
  buildMenu();
  createPanel();
  createGame();
  // نافذة اللعبة جنب الإعدادات
  const [px, py] = panelWin.getPosition();
  if (px > 560) gameWin.setPosition(Math.max(0, px - 560), py);
});

app.on('second-instance', () => { if (panelWin) { if (panelWin.isMinimized()) panelWin.restore(); panelWin.focus(); } });
app.on('before-quit', () => { quitting = true; });
app.on('window-all-closed', () => app.quit());
