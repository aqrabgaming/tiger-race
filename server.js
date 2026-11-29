/*
 * سباق النمور — سيرفر اللعبة
 * يتصل بلايف تيك توك (مكتبة tiktok-live-connector)، يحسب النقاط،
 * ويرسل التحديثات لحظياً لواجهة اللعبة ولوحة التحكم.
 * لا يحتاج إلا Node.js + مكتبة tiktok-live-connector.
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

const PORT = Number(process.env.PORT) || 3939;
const ROOT = __dirname;
const PUBLIC = path.join(ROOT, 'public');
// مكان حفظ الإعدادات والملفات المرفوعة (بالتطبيق المثبّت: مجلد بيانات المستخدم)
const DATA = process.env.TIGER_DATA_DIR || ROOT;
fs.mkdirSync(DATA, { recursive: true });
const MEDIA = path.join(DATA, 'media');
const CONFIG_FILE = path.join(DATA, 'config.json');
const GIFTS_FILE = path.join(DATA, 'gifts-cache.json');
const DEFAULT_CONFIG = require('./public/defaults.js');
const I18N = require('./public/i18n.js');
fs.mkdirSync(MEDIA, { recursive: true });

let TikTok = null;
try { TikTok = require('tiktok-live-connector'); }
catch (e) { console.warn('⚠️  مكتبة tiktok-live-connector غير مثبتة — شغّل: npm install'); }

/* ------------------------------ الإعدادات ------------------------------ */
const clone = (o) => JSON.parse(JSON.stringify(o));
function deepMerge(base, over) {
  if (Array.isArray(base) || Array.isArray(over)) return over !== undefined ? over : base;
  if (typeof base !== 'object' || base === null) return over !== undefined ? over : base;
  const out = { ...base };
  for (const k of Object.keys(over || {})) out[k] = deepMerge(base[k], over[k]);
  return out;
}
let config = clone(DEFAULT_CONFIG);
try { config = deepMerge(config, JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8'))); } catch (_) {}
// النصوص الافتراضية القديمة → فاضي، حتى تتبدل حسب اللغة
for (const [k, olds] of [['title', ['سباق النمور']], ['subtitle', ['اكتب اسم دولتك بالتعليقات وشجّع نمرها!', 'اكتب اسم دولتك بالتعليقات وادعم نمرها بالهدايا!']]]) if (olds.includes(config[k])) config[k] = '';
if (config.music && Number(config.music.holdSec) === 12) config.music.holdSec = 0;   // القيمة القديمة: الأغنية كانت توقف بعد 12 ثانية
function saveConfig() { fs.writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2)); }

let gifts = [];
try { gifts = JSON.parse(fs.readFileSync(GIFTS_FILE, 'utf8')); } catch (_) {}
if (!gifts.length) gifts = [   // هدايا شائعة لحتى ما تكون القائمة فاضية (الصور بتنضاف لما توصل الهدية باللايف)
  ['Rose', 1], ['TikTok', 1], ['Ice Cream Cone', 1], ['Heart Me', 1], ['Finger Heart', 5], ['GG', 1], ['Doughnut', 30], ['Perfume', 20],
  ['Hand Hearts', 100], ['Confetti', 100], ['Cap', 99], ['Corgi', 299], ['Money Gun', 500], ['Galaxy', 1000], ['Lion', 29999], ['Universe', 44999]
].map(([name, diamonds]) => ({ id: null, name, diamonds, image: '' }));

/* ------------------------------ حالة اللعبة ------------------------------ */
const state = { points: {}, winner: null, roundEndsAt: null, round: 1 };
const teams = new Map();      // uniqueId -> countryId
const streaks = new Map();    // تتبع سلاسل الهدايا المتكررة
const commentAt = new Map();  // آخر تعليق احتُسب لكل مشاهد
let resetTimer = null;

function country(id) { return config.countries.find((c) => c.id === id); }
function ensurePoints() {
  for (const c of config.countries) if (typeof state.points[c.id] !== 'number') state.points[c.id] = 0;
  for (const id of Object.keys(state.points)) if (!country(id)) delete state.points[id];
}
ensurePoints();

function addPoints(countryId, amount, meta = {}) {
  const c = country(countryId);
  if (!c || !amount || state.winner) return;
  state.points[countryId] = Math.max(0, (state.points[countryId] || 0) + amount);
  broadcast('boost', { country: countryId, amount, ...meta });
  scheduleState();
  if (config.game.mode === 'target' && state.points[countryId] >= config.game.target) declareWinner(countryId);
}

function declareWinner(countryId) {
  state.winner = countryId;
  const sec = Number(config.game.autoResetSec) || 0;
  state.roundEndsAt = sec > 0 ? Date.now() + sec * 1000 : null;
  broadcast('win', { country: countryId, roundEndsAt: state.roundEndsAt });
  pushState();
  log('🏆', 'فاز {name} بالسباق!', { cid: countryId, name: country(countryId)?.name || countryId });
  clearTimeout(resetTimer);
  if (sec > 0) resetTimer = setTimeout(resetGame, sec * 1000);
}

function resetGame() {
  clearTimeout(resetTimer);
  for (const id of Object.keys(state.points)) state.points[id] = 0;
  state.winner = null; state.roundEndsAt = null; state.round++;
  streaks.clear(); commentAt.clear();
  broadcast('reset', {});
  pushState();
  log('🔄', 'بدأت الجولة {n}', { n: state.round });
}

/* ------------------------------ البث اللحظي (SSE) ------------------------------ */
const clients = new Set();
let musicState = null;   // حالة الأغاني من نافذة اللعبة (لحتى اللوحة تعرض ليش الأغنية مو شغالة)
function send(res, type, data) { if (res.destroyed || res.writableEnded) { clients.delete(res); return; } res.write(`event: ${type}\ndata: ${JSON.stringify(data)}\n\n`); }
function broadcast(type, data) { for (const res of clients) send(res, type, data); }
let stateTimer = null;
function pushState() { stateTimer = null; broadcast('state', state); }
function scheduleState() { if (!stateTimer) stateTimer = setTimeout(pushState, 80); }
setInterval(() => broadcast('ping', Date.now()), 15000).unref();

const logs = [];
function log(icon, text, vars = {}, extra = {}) {
  const entry = { t: Date.now(), icon, text, vars, ...extra };
  logs.push(entry); if (logs.length > 200) logs.shift();
  broadcast('log', entry);
}

/* ------------------------------ الاتصال بتيك توك ------------------------------ */
let conn = null;
let manualDisconnect = true;
let reconnectTimer = null;
let reconnectDelay = 5000;
const status = { state: 'disconnected', message: 'غير متصل', vars: {}, retryIn: 0, username: '', roomId: null, viewers: 0, likes: 0, gifts: 0, comments: 0, since: null, library: !!TikTok };

function setStatus(st, message, extra = {}, vars = {}) {
  Object.assign(status, { state: st, message, vars, retryIn: 0, detail: '' }, extra);
  broadcast('status', status);
  console.log(`[${st}] ${I18N.t(message, vars, 'en')}`);
}

function userOf(d) {   // يدعم شكل بيانات المكتبة الجديد (displayId/idStr/avatarThumb) والقديم (uniqueId/profilePictureUrl)
  const u = d.user || d || {};
  const urlOf = (o) => (o && (o.urlList?.[0] || o.url?.[0] || o.urls?.[0] || o.url_list?.[0])) || '';
  const pic = u.profilePictureUrl || urlOf(u.avatarThumb) || urlOf(u.avatarMedium) || urlOf(u.avatarLarge) || urlOf(u.profilePicture) || '';
  const handle = u.uniqueId || u.displayId || u.username || '';
  const id = String(handle || u.idStr || u.userId || u.secUid || u.id || '');
  return { id: id || ('anon-' + (u.nickname || '')), name: u.nickname || handle || 'مشاهد', avatar: pic };
}
function giftOf(d) {
  const gd = d.giftDetails || d.gift || {};
  const ex = d.extendedGiftInfo || {};
  return {
    id: d.giftId ?? gd.id ?? ex.id ?? null,
    name: d.giftName || gd.giftName || gd.name || ex.name || 'Gift',
    diamonds: Number(d.diamondCount ?? gd.diamondCount ?? ex.diamond_count ?? 1) || 1,
    type: Number(d.giftType ?? gd.giftType ?? gd.type ?? ex.type ?? 0),
    repeatCount: Number(d.repeatCount ?? 1) || 1,
    repeatEnd: Boolean(d.repeatEnd),
    groupId: d.groupId || d.comboId || '',
    image: d.giftPictureUrl || gd.giftImage?.url?.[0] || gd.giftImage?.urlList?.[0] || gd.giftImage?.giftPictureUrl || gd.image?.url_list?.[0] || gd.image?.urlList?.[0] || gd.icon?.url?.[0] || ex.image?.url_list?.[0] || ''
  };
}
const norm = (s) => String(s || '').toLowerCase().normalize('NFKC').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').trim();

let aliasCache = new Map();
function countryByComment(text) {   // بيتعرّف على اسم الدولة بأي لغة (وحتى إيموجي العلم)
  let best = null, score = 0;
  for (const c of config.countries) { const sc = I18N.matchScore(text, c, aliasCache); if (sc > score) { score = sc; best = c; } }
  return best;
}

function wire(c) {
  c.on('chat', (d) => {
    status.comments++;
    const u = userOf(d);
    const found = countryByComment(d.comment);
    if (found) {
      const changed = teams.get(u.id) !== found.id;
      teams.set(u.id, found.id);
      if (changed) { broadcast('join', { user: u.name, avatar: u.avatar, country: found.id }); log('🤝', '{user} انضم لفريق {team}', { user: u.name, tid: found.id, team: found.name }, { kind: 'join' }); }
      const now = Date.now(), last = commentAt.get(u.id) || 0;   // منع السبام: نقاط التعليق عند الانضمام، وبعدها مرة كل 10 ثواني لكل مشاهد
      if (config.game.pointsPerComment > 0 && (changed || now - last >= 10000)) { commentAt.set(u.id, now); if (commentAt.size > 5000) commentAt.clear(); } else return log('💬', '{user}: {text}', { user: u.name, text: d.comment }, { kind: 'chat' });
      addPoints(found.id, Number(config.game.pointsPerComment), { user: u.name, avatar: u.avatar, kind: 'comment' });
    }
    log('💬', '{user}: {text}', { user: u.name, text: d.comment }, { kind: 'chat' });
  });

  c.on('gift', (d) => {
    const u = userOf(d);
    const g = giftOf(d);
    let count;
    if (g.type === 1) {                         // هدية قابلة للتكرار (سلسلة) — نحسب الزيادة فوراً
      const key = `${u.id}|${g.id}|${g.groupId}`;
      const prev = streaks.get(key) || 0;
      count = g.repeatCount - prev;
      if (g.repeatEnd) streaks.delete(key); else streaks.set(key, g.repeatCount);
    } else count = g.repeatCount || 1;
    if (count <= 0) return;
    status.gifts += count;

    learnGift(g);
    // أي هدية من لاعب منضم بتنحسب لدولته (الفريق بيتحدد لما يكتب اسم دولته بالتعليقات)
    const target = teams.has(u.id) ? country(teams.get(u.id)) : null;

    const pts = Math.round(g.diamonds * count * Number(config.game.pointsPerDiamond || 1));
    if (target) log('🎁', '{user} أرسل {gift} ×{count} ← {team} +{pts}', { user: u.name, gift: g.name, count, tid: target.id, team: target.name, pts }, { kind: 'gift' });
    else log('🎁', '{user} أرسل {gift} ×{count} (بدون فريق — لازم يكتب اسم دولته)', { user: u.name, gift: g.name, count }, { kind: 'gift' });
    if (target) addPoints(target.id, pts, { user: u.name, avatar: u.avatar, gift: g.name, giftImage: g.image, count, kind: 'gift' });
  });

  c.on('like', (d) => {
    const u = userOf(d);
    const n = Number(d.likeCount || 1);
    if (d.totalLikeCount) status.likes = Number(d.totalLikeCount); else status.likes += n;
    const team = teams.get(u.id);
    if (team && config.game.pointsPerLike > 0) addPoints(team, Math.round(n * Number(config.game.pointsPerLike)), { user: u.name, kind: 'like' });
    if (team) log('❤️', '{user} ❤️×{n} ← {team}', { user: u.name, n, tid: team, team: country(team)?.name || team }, { kind: 'like' });
    else log('❤️', '{user} ❤️×{n} (بدون فريق — لازم يكتب اسم دولته)', { user: u.name, n }, { kind: 'like' });
    scheduleStatus();
  });

  c.on('roomUser', (d) => { status.viewers = Number(d.viewerCount ?? d.total ?? d.totalUser ?? 0); scheduleStatus(); });
  c.on('member', (d) => log('👋', '{user} دخل البث', { user: userOf(d).name }, { kind: 'member' }));
  c.on('streamEnd', () => { if (c !== conn) return; setStatus('ended', 'انتهى البث المباشر'); scheduleReconnect(); });
  c.on('disconnected', () => {
    if (manualDisconnect || c !== conn || status.state !== 'connected') return;   // فشل الاتصال الأول بيعالجه connectTikTok نفسه
    setStatus('reconnecting', 'انقطع الاتصال — جاري إعادة المحاولة…');
    scheduleReconnect();
  });
  c.on('error', (e) => console.warn('TikTok error:', e?.message || e));
}

let statusTimer = null;
function scheduleStatus() { if (!statusTimer) statusTimer = setTimeout(() => { statusTimer = null; broadcast('status', status); }, 1000); }

function errText(e) {   // نص الخطأ كامل مع الأخطاء الفرعية (لما كل طرق إيجاد اللايف تفشل)
  const subs = (e && (e.requestErrs || e.errors)) || [];
  const parts = [String(e?.message || e || '')];
  for (const x of subs) parts.push(String(x?.message || x).replace(/\s+/g, ' ').slice(0, 160));
  return parts.join(' | ');
}
function explainError(e) {
  const m = errText(e), name = e?.constructor?.name || '';
  if (name === 'UserOfflineError' || /offline|isn't online|LIVE has ended|not currently live|status.*4\b/i.test(m)) return 'الحساب ليس في بث مباشر الآن — افتح اللايف ثم اضغط اتصال';
  if (name === 'SignatureRateLimitError' || /\[Rate Limited\]|\b429\b|too many requests/i.test(m)) return ['تم رفض الطلب مؤقتاً (حد الاستخدام) — جرّب بعد دقيقة أو أضف Sign API Key', { err: m.slice(0, 300) }];
  if (/Room ID/i.test(m)) return ['ما قدرت لاقي اللايف — تأكد إن البث شغال هلق واسم المستخدم صحيح', { err: m.slice(0, 300) }];
  if (/not found|user.*exist|404|InvalidUniqueId/i.test(m)) return 'اسم المستخدم غير صحيح';
  if (/ENOTFOUND|ECONN|ETIMEDOUT|timeout|network|socket hang up/i.test(m)) return ['مشكلة بالإنترنت — تأكد من الاتصال', { err: m.slice(0, 300) }];
  return ['فشل الاتصال: {err}', { err: m.slice(0, 300) }];
}

let connectSeq = 0;
async function connectTikTok(username) {
  const seq = ++connectSeq;   // ضغطتين ورا بعض ما بيعملوا اتصالين
  username = String(username || config.username || '').replace(/^@/, '').trim();
  if (!username) return setStatus('error', 'اكتب اسم المستخدم أولاً');
  if (!TikTok) return setStatus('error', 'مكتبة tiktok-live-connector غير مثبتة — شغّل npm install');
  await disconnectTikTok(true);
  if (seq !== connectSeq) return;
  manualDisconnect = false;
  if (config.username !== username) { config.username = username; saveConfig(); broadcast('config', config); }

  const Conn = TikTok.TikTokLiveConnection || TikTok.WebcastPushConnection;
  // enableExtendedGiftInfo بيحتاج خطة Euler مدفوعة (Business) — بنطفّيه، ومعلومات الهدية بتوصل مع كل هدية أصلاً
  const opts = { processInitialData: false, enableExtendedGiftInfo: false, fetchRoomInfoOnConnect: true };
  const key = String(config.signApiKey || '').trim();
  if (key) {
    // المكتبة بتحفظ أول عميل توقيع بتعمله، فلازم نحدّث المفتاح ونعمل عميل جديد كل مرة
    try { if (TikTok.SignConfig) { TikTok.SignConfig.apiKey = key; TikTok.SignConfig.cachedInstance = undefined; } } catch (_) {}   // نلغي العميل المحفوظ القديم
    opts.signApiKey = key;
    try { if (TikTok.createEulerClient) opts.eulerApiInstance = TikTok.createEulerClient(); } catch (_) {}
  }
  try { if (TikTok.RoomIdRouteConfig) TikTok.RoomIdRouteConfig.skipFetchRoomIdFromEulerRoute = !key; } catch (_) {}   // هالطريق بدها حساب مدفوع
  conn = new Conn(username, opts);
  wire(conn);
  setStatus('connecting', 'جاري الاتصال بلايف @{u}…', { username, roomId: null }, { u: username });
  try {
    const mine = conn;
    const st = await mine.connect();
    if (seq !== connectSeq || conn !== mine) { try { await mine.disconnect(); } catch (_) {} return; }
    reconnectDelay = 5000;
    setStatus('connected', 'متصل بلايف @{u} ✅', { roomId: st?.roomId || null, since: Date.now() }, { u: username });
    log('✅', 'تم الاتصال بلايف @{u}', { u: username });
    if (config.businessGiftList) loadGifts();   // قائمة الهدايا الكاملة بدها خطة مدفوعة
  } catch (e) {
    if (seq !== connectSeq) return;   // اتصال أحدث بلّش أو المستخدم ضغط قطع
    console.warn('connect error:', e && (e.stack || e.message || e));
    { const ex = explainError(e), det = errText(e).slice(0, 400); Array.isArray(ex) ? setStatus('error', ex[0], { detail: det }, ex[1]) : setStatus('error', ex, { detail: det }); }
    scheduleReconnect();
  }
}

async function disconnectTikTok(silent) {
  if (!silent) connectSeq++;   // يلغي أي محاولة اتصال شغالة
  manualDisconnect = true;
  clearTimeout(reconnectTimer);
  if (conn) { try { await conn.disconnect(); } catch (_) {} conn.removeAllListeners?.(); conn = null; }
  if (!silent) setStatus('disconnected', 'غير متصل', { since: null, roomId: null });
}

function scheduleReconnect() {
  if (manualDisconnect || !config.autoReconnect) return;
  clearTimeout(reconnectTimer);
  const wait = reconnectDelay;
  reconnectDelay = Math.min(reconnectDelay * 1.6, 60000);
  status.retryIn = Math.round(wait / 1000);
  broadcast('status', status);
  reconnectTimer = setTimeout(() => { if (!manualDisconnect) connectTikTok(config.username); }, wait);
}

// بنتعلّم الهدايا من اللايف نفسه: كل هدية بتوصل بتنضاف لقائمة الاختيار باللوحة (مع صورتها وعدد الماسات)
let learnTimer = null;
function learnGift(g) {
  if (!g || !g.name) return;
  const ex = gifts.find((x) => (g.id && String(x.id) === String(g.id)) || x.name.toLowerCase() === g.name.toLowerCase());
  if (ex) { if (!ex.image && g.image) ex.image = g.image; return; }
  gifts.push({ id: g.id, name: g.name, diamonds: g.diamonds || 0, image: g.image || '' });
  gifts.sort((a, b) => a.diamonds - b.diamonds);
  clearTimeout(learnTimer);
  learnTimer = setTimeout(() => { try { fs.writeFileSync(GIFTS_FILE, JSON.stringify(gifts)); } catch (_) {} broadcast('gifts', gifts); }, 1500);
}
async function loadGifts() {
  if (!conn) return;
  const fn = conn.fetchAvailableGifts || conn.getAvailableGifts;
  if (!fn) return;
  try {
    const list = await fn.call(conn);
    const arr = Array.isArray(list) ? list : (list?.gifts || []);
    const mapped = arr.map((g) => ({
      id: g.id, name: g.name,
      diamonds: g.diamond_count ?? g.diamondCount ?? 0,
      image: g.image?.url_list?.[0] || g.image?.urlList?.[0] || g.icon?.url_list?.[0] || ''
    })).filter((g) => g.name).sort((a, b) => a.diamonds - b.diamonds);
    if (mapped.length) {
      gifts = mapped;
      fs.writeFileSync(GIFTS_FILE, JSON.stringify(gifts));
      broadcast('gifts', gifts);
      // تحديث صور الهدايا المختارة تلقائياً
      let touched = false;
      for (const c of config.countries) {
        if (!c.gift) continue;
        const m = gifts.find((g) => (c.gift.id && String(g.id) === String(c.gift.id)) || norm(g.name) === norm(c.gift.name));
        if (m && (c.gift.image !== m.image || c.gift.id !== m.id)) { c.gift.image = m.image; c.gift.id = m.id; touched = true; }
      }
      if (touched) { saveConfig(); broadcast('config', config); }
    }
  } catch (e) { console.warn('تعذر جلب قائمة الهدايا:', e?.message || e); }
}

/* ------------------------------ HTTP ------------------------------ */
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.ogg': 'audio/ogg', '.m4a': 'audio/mp4', '.aac': 'audio/aac', '.webm': 'video/webm', '.mp4': 'video/mp4', '.mov': 'video/quicktime' };

function serveFile(res, file, req) {
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) { res.writeHead(404); return res.end('Not found'); }
    const type = MIME[path.extname(file).toLowerCase()] || 'application/octet-stream';
    const range = req.headers.range;
    if (range && /^bytes=/.test(range)) {            // دعم التقديم في ملفات الصوت والفيديو
      const [s, e] = range.replace('bytes=', '').split(',')[0].split('-');
      let start = s === '' ? Math.max(0, st.size - (Number(e) || 0)) : Number(s), end = (s !== '' && e) ? Number(e) : st.size - 1;
      if (!Number.isFinite(start) || !Number.isFinite(end)) { start = 0; end = st.size - 1; }
      end = Math.min(end, st.size - 1);
      if (start > end || start >= st.size) { res.writeHead(416, { 'Content-Range': `bytes */${st.size}` }); return res.end(); }
      res.writeHead(206, { 'Content-Type': type, 'Content-Range': `bytes ${start}-${end}/${st.size}`, 'Accept-Ranges': 'bytes', 'Content-Length': end - start + 1 });
      return fs.createReadStream(file, { start, end }).on('error', () => res.destroy()).pipe(res);
    }
    res.writeHead(200, { 'Content-Type': type, 'Content-Length': st.size, 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-cache' });
    fs.createReadStream(file).on('error', () => res.destroy()).pipe(res);
  });
}
function readBody(req, limit = 300 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = []; let size = 0;
    req.on('data', (c) => { size += c.length; if (size > limit) { reject(new Error('too large')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}
function json(res, code, obj) { res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' }); res.end(JSON.stringify(obj)); }

const server = http.createServer(async (req, res) => {
  let url, p;
  try { url = new URL(req.url, 'http://127.0.0.1'); p = decodeURIComponent(url.pathname); }
  catch (_) { res.writeHead(400); return res.end('Bad request'); }
  try {
    if (p === '/' || p === '/panel') return serveFile(res, path.join(PUBLIC, 'panel.html'), req);
    if (p === '/overlay') return serveFile(res, path.join(PUBLIC, 'overlay.html'), req);

    if (p === '/events') {
      res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive', 'Access-Control-Allow-Origin': '*' });
      res.write('retry: 2000\n\n');
      clients.add(res);
      send(res, 'config', config); send(res, 'state', state); send(res, 'status', status);
      if (url.searchParams.get('panel')) { send(res, 'gifts', gifts); send(res, 'logs', logs.slice(-80)); if (musicState) send(res, 'musicstate', musicState); }
      req.on('close', () => clients.delete(res));
      return;
    }

    if (p.startsWith('/api/')) {
      if (req.method === 'GET' && p === '/api/config') return json(res, 200, config);
      if (req.method !== 'POST') return json(res, 405, { error: 'method' });

      if (p === '/api/upload') {
        const buf = await readBody(req);
        const orig = String(url.searchParams.get('name') || 'file');
        const ext = (path.extname(orig).toLowerCase().match(/^\.[a-z0-9]{1,5}$/) || [''])[0];
        const name = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}${ext}`;
        fs.writeFileSync(path.join(MEDIA, name), buf);
        return json(res, 200, { url: '/media/' + name, name: orig });
      }

      const body = JSON.parse((await readBody(req, 5 * 1024 * 1024)).toString() || '{}');
      switch (p) {
        case '/api/config':
          config = deepMerge(clone(DEFAULT_CONFIG), body);
          if (Array.isArray(body.countries)) config.countries = body.countries;
          ensurePoints(); saveConfig(); aliasCache = new Map();
          broadcast('config', config); pushState();
          return json(res, 200, { ok: true });
        case '/api/connect': connectTikTok(body.username); return json(res, 200, { ok: true });
        case '/api/disconnect': await disconnectTikTok(false); return json(res, 200, { ok: true });
        case '/api/reset': resetGame(); return json(res, 200, { ok: true });
        case '/api/stop-music': broadcast('stopmusic', {}); return json(res, 200, { ok: true });
        case '/api/musicstate': musicState = { ...body, t: Date.now() }; broadcast('musicstate', musicState); return json(res, 200, { ok: true });
        case '/api/points':
          if (state.winner && body.force) { state.winner = null; }
          addPoints(body.id, Number(body.delta) || 0, { user: body.user || 'اختبار', kind: body.kind || 'test', gift: body.gift, giftImage: body.giftImage, count: body.count });
          return json(res, 200, { ok: true });
        case '/api/setpoints':
          for (const [id, v] of Object.entries(body.points || {})) if (country(id)) state.points[id] = Math.max(0, Number(v) || 0);
          pushState(); return json(res, 200, { ok: true });
        case '/api/factory-reset':
          config = clone(DEFAULT_CONFIG); ensurePoints(); saveConfig(); aliasCache = new Map(); broadcast('config', config); pushState();
          return json(res, 200, { ok: true });
      }
      return json(res, 404, { error: 'unknown' });
    }

    if (p.startsWith('/media/')) return serveFile(res, path.join(MEDIA, path.basename(p)), req);
    const file = path.normalize(path.join(PUBLIC, p));
    if (!file.startsWith(PUBLIC)) { res.writeHead(403); return res.end(); }
    return serveFile(res, file, req);
  } catch (e) {
    console.error(e);
    json(res, 500, { error: String(e.message || e) });
  }
});

function start(port = PORT, { openBrowser = !process.env.NO_OPEN } = {}) {
  return new Promise((resolve, reject) => {
    const onErr = (e) => { server.off('listening', onOk); reject(e); };
    const onOk = () => {
      server.off('error', onErr);
      const p = server.address().port, panel = `http://localhost:${p}/panel`;
      console.log('\n🐯  Tiger Race / سباق النمور');
      console.log(`   Panel:   ${panel}`);
      console.log(`   Overlay: http://localhost:${p}/overlay\n`);
      if (openBrowser) {
        const cmd = process.platform === 'win32' ? `start "" "${panel}"` : process.platform === 'darwin' ? `open "${panel}"` : `xdg-open "${panel}"`;
        exec(cmd, () => {});
      }
      resolve(p);
    };
    server.once('error', onErr); server.once('listening', onOk);
    server.listen(port, '127.0.0.1');
  });
}
async function stop() { await disconnectTikTok(true); await new Promise((r) => server.close(() => r())); }
module.exports = { start, stop };

if (require.main === module) {   // تشغيل مباشر: node server.js
  start().catch((e) => {
    if (e.code === 'EADDRINUSE') console.error(`❌ Port ${PORT} is busy — the game is probably already running: http://localhost:${PORT}/panel`);
    else console.error(e);
    process.exit(1);
  });
  process.on('SIGINT', async () => { await disconnectTikTok(true); process.exit(0); });
}
