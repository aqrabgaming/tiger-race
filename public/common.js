/* أدوات مشتركة: رسم الأعلام، الصوت، والاتصال بالسيرفر */

/* ============================ الأعلام ============================ */
const Flags = (() => {
  function star(ctx, cx, cy, r, points = 5, inner = 0.4, rot = -Math.PI / 2) {
    ctx.beginPath();
    for (let i = 0; i < points * 2; i++) {
      const rr = i % 2 ? r * inner : r;
      const a = rot + (i * Math.PI) / points;
      ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
    }
    ctx.closePath(); ctx.fill();
  }
  function stripesH(ctx, w, h, colors) { const s = h / colors.length; colors.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(0, i * s, w, s + 1); }); }
  function stripesV(ctx, w, h, colors) { const s = w / colors.length; colors.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(i * s, 0, s + 1, h); }); }
  function crescent(ctx, cx, cy, r, off, bg, color) {
    ctx.fillStyle = color; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(cx + off, cy, r * 0.8, 0, Math.PI * 2); ctx.fill();
  }
  function hoistTriangle(ctx, w, h, color, depth = 0.4) { ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(w * depth, h / 2); ctx.lineTo(0, h); ctx.closePath(); ctx.fill(); }

  const list = {
    kurdistan: { name: 'كردستان', draw(ctx, w, h) {
      stripesH(ctx, w, h, ['#ED2024', '#FFFFFF', '#278E43']);
      ctx.fillStyle = '#FEBD11'; const cx = w / 2, cy = h / 2, r = h * 0.2;
      star(ctx, cx, cy, r * 1.35, 21, 0.62);
      ctx.beginPath(); ctx.arc(cx, cy, r * 0.75, 0, Math.PI * 2); ctx.fill();
    } },
    turkey: { name: 'تركيا', draw(ctx, w, h) {
      ctx.fillStyle = '#E30A17'; ctx.fillRect(0, 0, w, h);
      crescent(ctx, w * 0.36, h / 2, h * 0.25, h * 0.0625, '#E30A17', '#fff');
      ctx.fillStyle = '#fff'; star(ctx, w * 0.5, h / 2, h * 0.125, 5, 0.38, Math.PI);
    } },
    syria: { name: 'سوريا (علم الثورة)', draw(ctx, w, h) {
      stripesH(ctx, w, h, ['#007A3D', '#FFFFFF', '#000000']);
      ctx.fillStyle = '#CE1126'; [0.3, 0.5, 0.7].forEach((x) => star(ctx, w * x, h / 2, h * 0.12));
    } },
    syria_old: { name: 'سوريا (العلم القديم)', draw(ctx, w, h) {
      stripesH(ctx, w, h, ['#CE1126', '#FFFFFF', '#000000']);
      ctx.fillStyle = '#007A3D'; [0.36, 0.64].forEach((x) => star(ctx, w * x, h / 2, h * 0.13));
    } },
    iraq: { name: 'العراق', draw(ctx, w, h) {
      stripesH(ctx, w, h, ['#CE1126', '#FFFFFF', '#000000']);
      ctx.fillStyle = '#007A3D'; ctx.font = `bold ${h * 0.24}px "Cairo", "Tahoma", sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('الله أكبر', w / 2, h / 2 + h * 0.01);
    } },
    palestine: { name: 'فلسطين', draw(ctx, w, h) { stripesH(ctx, w, h, ['#000000', '#FFFFFF', '#149954']); hoistTriangle(ctx, w, h, '#E4312B', 0.42); } },
    jordan: { name: 'الأردن', draw(ctx, w, h) {
      stripesH(ctx, w, h, ['#000000', '#FFFFFF', '#007A3D']); hoistTriangle(ctx, w, h, '#CE1126', 0.5);
      ctx.fillStyle = '#fff'; star(ctx, w * 0.17, h / 2, h * 0.08, 7, 0.45);
    } },
    lebanon: { name: 'لبنان', draw(ctx, w, h) {
      stripesH(ctx, w, h, ['#ED1C24', '#FFFFFF', '#FFFFFF', '#ED1C24']);
      ctx.fillStyle = '#00A651'; const cx = w / 2, cy = h / 2;
      for (let i = 0; i < 4; i++) { const yy = cy - h * 0.2 + i * h * 0.1, ww = w * (0.06 + i * 0.045); ctx.beginPath(); ctx.moveTo(cx, yy - h * 0.06); ctx.lineTo(cx + ww, yy + h * 0.06); ctx.lineTo(cx - ww, yy + h * 0.06); ctx.fill(); }
      ctx.fillRect(cx - w * 0.012, cy + h * 0.15, w * 0.024, h * 0.08);
    } },
    egypt: { name: 'مصر', draw(ctx, w, h) {
      stripesH(ctx, w, h, ['#CE1126', '#FFFFFF', '#000000']);
      ctx.fillStyle = '#C09300'; ctx.beginPath(); ctx.ellipse(w / 2, h / 2, h * 0.09, h * 0.13, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(w / 2 - h * 0.2, h * 0.42); ctx.lineTo(w / 2, h * 0.5); ctx.lineTo(w / 2 + h * 0.2, h * 0.42); ctx.lineTo(w / 2, h * 0.6); ctx.fill();
    } },
    saudi: { name: 'السعودية', draw(ctx, w, h) {
      ctx.fillStyle = '#006C35'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#fff'; ctx.font = `bold ${h * 0.15}px "Cairo", "Tahoma", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('لا إله إلا الله محمد رسول الله', w / 2, h * 0.4, w * 0.8);
      ctx.fillRect(w * 0.25, h * 0.66, w * 0.5, h * 0.035); ctx.fillRect(w * 0.25, h * 0.62, w * 0.02, h * 0.11);
    } },
    uae: { name: 'الإمارات', draw(ctx, w, h) { stripesH(ctx, w, h, ['#00732F', '#FFFFFF', '#000000']); ctx.fillStyle = '#FF0000'; ctx.fillRect(0, 0, w * 0.25, h); } },
    qatar: { name: 'قطر', draw(ctx, w, h) {
      ctx.fillStyle = '#8A1538'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(w * 0.3, 0);
      const n = 9; for (let i = 0; i <= n * 2; i++) ctx.lineTo(i % 2 ? w * 0.4 : w * 0.3, (h * i) / (n * 2));
      ctx.lineTo(0, h); ctx.fill();
    } },
    kuwait: { name: 'الكويت', draw(ctx, w, h) {
      stripesH(ctx, w, h, ['#007A3D', '#FFFFFF', '#CE1126']); ctx.fillStyle = '#000';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(w * 0.25, h / 3); ctx.lineTo(w * 0.25, (2 * h) / 3); ctx.lineTo(0, h); ctx.fill();
    } },
    yemen: { name: 'اليمن', draw(ctx, w, h) { stripesH(ctx, w, h, ['#CE1126', '#FFFFFF', '#000000']); } },
    libya: { name: 'ليبيا', draw(ctx, w, h) {
      stripesH(ctx, w, h, ['#E70013', '#000000', '#000000', '#239E46']);
      crescent(ctx, w * 0.48, h / 2, h * 0.16, h * 0.04, '#000', '#fff'); ctx.fillStyle = '#fff'; star(ctx, w * 0.56, h / 2, h * 0.07);
    } },
    sudan: { name: 'السودان', draw(ctx, w, h) { stripesH(ctx, w, h, ['#D21034', '#FFFFFF', '#000000']); hoistTriangle(ctx, w, h, '#007229', 0.35); } },
    morocco: { name: 'المغرب', draw(ctx, w, h) {
      ctx.fillStyle = '#C1272D'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#006233'; ctx.lineWidth = h * 0.035; ctx.beginPath();
      const r = h * 0.24; for (let i = 0; i <= 5; i++) { const a = -Math.PI / 2 + (i * 4 * Math.PI) / 5; ctx.lineTo(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r); }
      ctx.closePath(); ctx.stroke();
    } },
    algeria: { name: 'الجزائر', draw(ctx, w, h) {
      stripesV(ctx, w, h, ['#006633', '#FFFFFF']);
      ctx.fillStyle = '#D21034'; ctx.beginPath(); ctx.arc(w / 2, h / 2, h * 0.25, 0, Math.PI * 2); ctx.fill();
      ctx.save(); ctx.beginPath(); ctx.arc(w / 2 + h * 0.065, h / 2, h * 0.2, 0, Math.PI * 2); ctx.clip();
      stripesV(ctx, w, h, ['#006633', '#FFFFFF']); ctx.restore();
      ctx.fillStyle = '#D21034'; star(ctx, w / 2 + h * 0.09, h / 2, h * 0.1, 5, 0.4, Math.PI);
    } },
    tunisia: { name: 'تونس', draw(ctx, w, h) {
      ctx.fillStyle = '#E70013'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(w / 2, h / 2, h * 0.25, 0, Math.PI * 2); ctx.fill();
      crescent(ctx, w / 2, h / 2, h * 0.19, h * 0.05, '#fff', '#E70013'); ctx.fillStyle = '#E70013'; star(ctx, w / 2 + h * 0.03, h / 2, h * 0.09, 5, 0.4, Math.PI);
    } },
    azerbaijan: { name: 'أذربيجان', draw(ctx, w, h) {
      stripesH(ctx, w, h, ['#00B5E2', '#EF3340', '#509E2F']);
      crescent(ctx, w * 0.48, h / 2, h * 0.15, h * 0.035, '#EF3340', '#fff'); ctx.fillStyle = '#fff'; star(ctx, w * 0.55, h / 2, h * 0.07, 8, 0.5);
    } },
    afghanistan: { name: 'أفغانستان', draw(ctx, w, h) {
      stripesV(ctx, w, h, ['#000000', '#D32011', '#007A36']);
      ctx.strokeStyle = '#fff'; ctx.lineWidth = h * 0.03; ctx.beginPath(); ctx.arc(w / 2, h / 2, h * 0.2, 0, Math.PI * 2); ctx.stroke();
    } },
    iran: { name: 'إيران', draw(ctx, w, h) { stripesH(ctx, w, h, ['#239F40', '#FFFFFF', '#DA0000']); ctx.fillStyle = '#DA0000'; ctx.beginPath(); ctx.arc(w / 2, h / 2, h * 0.09, 0, Math.PI * 2); ctx.fill(); } },
    germany: { name: 'ألمانيا', draw(ctx, w, h) { stripesH(ctx, w, h, ['#000000', '#DD0000', '#FFCE00']); } },
    france: { name: 'فرنسا', draw(ctx, w, h) { stripesV(ctx, w, h, ['#002395', '#FFFFFF', '#ED2939']); } }
  };

  const cache = new Map();
  function key(f, w, h) { return `${f.type}:${f.value}:${w}x${h}`; }

  // يرجع Canvas فيه العلم (يُحدَّث تلقائياً عند تحميل الصورة)
  function get(flag, w = 600, h = 400) {
    flag = flag || { type: 'builtin', value: 'kurdistan' };
    const k = key(flag, w, h);
    if (cache.has(k)) return cache.get(k);
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#888'; ctx.fillRect(0, 0, w, h);
    if (flag.type === 'builtin') (list[flag.value] || list.kurdistan).draw(ctx, w, h);
    else {
      const src = flag.type === 'iso' ? `https://flagcdn.com/w640/${String(flag.value).toLowerCase().trim()}.png` : flag.value;
      const img = new Image(); img.crossOrigin = 'anonymous';
      img.onload = () => { // cover
        const s = Math.max(w / img.width, h / img.height);
        ctx.drawImage(img, (w - img.width * s) / 2, (h - img.height * s) / 2, img.width * s, img.height * s);
        c.dataset.v = Date.now();
      };
      img.src = src;
    }
    cache.set(k, c);
    return c;
  }
  function clear() { cache.clear(); }
  return { list, get, star, clear };
})();

/* ============================ الموسيقى ============================ */
class Music {
  constructor() { this.tracks = new Map(); this.current = null; this.holdTimer = null; this.volume = 0.8; this.blocked = false; this.onBlocked = null; this.unlocked = false; }
  track(url) {
    if (!url) return null;
    if (!this.tracks.has(url)) { const a = new Audio(url); a.loop = true; a.preload = 'auto'; a.volume = 0; a.onerror = () => { this.failed = url; console.warn('ملف الأغنية غير موجود أو تالف:', url); }; a.onplaying = () => { if (this.failed === url) this.failed = null; }; this.tracks.set(url, a); }
    return this.tracks.get(url);
  }
  fade(a, to, ms = 700, then) {
    if (!a) return; clearInterval(a._fade);
    const from = a.volume, steps = Math.max(1, Math.round(ms / 30)); let i = 0;
    a._fade = setInterval(() => { i++; a.volume = Math.min(1, Math.max(0, from + ((to - from) * i) / steps)); if (i >= steps) { clearInterval(a._fade); then && then(); } }, 30);
  }
  isPlaying(url) { const a = url && this.tracks.get(url); return !!(a && this.current === a && !a.paused); }
  // minSwitchSec: ما بنبدّل لأغنية تانية قبل ما تكمّل الحالية هالمدة (حتى ما تتقطع الأغاني)
  play(url, holdSec = 12, restart = false, minSwitchSec = 0) {
    if (!url) return;
    const a = this.track(url);
    if (this.current && this.current !== a && minSwitchSec > 0 && !this.current.paused && Date.now() - (this.startedAt || 0) < minSwitchSec * 1000) {
      clearTimeout(this.holdTimer); if (holdSec > 0) this.holdTimer = setTimeout(() => this.stop(), holdSec * 1000);
      return;
    }
    if (this.current !== a) this.startedAt = Date.now();
    if (this.current !== a) {
      if (this.current) { const old = this.current; this.fade(old, 0, 600, () => old.pause()); }
      this.current = a;
      if (restart) a.currentTime = 0;
      const pr = a.play();
      if (pr) pr.then(() => { this.blocked = false; this.unlocked = true; }).catch((err) => { if (err && err.name === 'NotAllowedError') { this.blocked = true; this.onBlocked && this.onBlocked(); } else console.warn('تعذر تشغيل الأغنية:', url, err && err.message); });
      this.fade(a, this.volume, 700);
    } else if (a.paused) { a.play().catch(() => {}); this.fade(a, this.volume, 500); }
    else if (a.volume < this.volume) this.fade(a, this.volume, 300);
    clearTimeout(this.holdTimer);
    if (holdSec > 0) this.holdTimer = setTimeout(() => this.stop(), holdSec * 1000);
  }
  stop() { clearTimeout(this.holdTimer); const a = this.current; if (a) this.fade(a, 0, 900, () => a.pause()); this.current = null; }
  setVolume(v) { this.volume = v; if (this.current) { clearInterval(this.current._fade); this.current.volume = Math.max(0, Math.min(1, v)); } }
  unlock() { // يُستدعى بعد ضغطة المستخدم لتفعيل الصوت
    this.unlocked = true; this.blocked = false;
    if (this.current) this.current.play().catch(() => {});
  }
}


/* ===================== مدير الأغاني (نفس طريقة لعبة الخيول) =====================
 * كل 200ms بيقرر شو لازم يشتغل حسب النقاط الحالية، بدل ما يعتمد على أحداث ممكن تضيع:
 *  - المتصدر عنده أغنية → أغنيته. ما عنده → أغنية أفضل دولة عندها أغنية ونقاط.
 *  - الأغنية بتضل شغالة (loop) طول ما السباق ماشي، وما بتتبدل قبل 6 ثواني (إلا عند الفوز).
 *  - زر الإيقاف بيسكّت لحد أول تقدّم جديد.
 */
class MusicDirector {
  constructor(music, getCtx) { this.music = music; this.get = getCtx; this.url = ''; this.code = null; this.since = 0; this.paused = false; this.lastAdv = null; this.lastAdvAt = 0; this.reason = ''; this.timer = setInterval(() => this.tick(), 200); }
  boost(id) { this.lastAdv = id; this.lastAdvAt = Date.now(); this.paused = false; }
  stopNow() { this.paused = true; this.url = ''; this.code = null; this.music.stop(); }
  reset() { this.lastAdv = null; this.paused = false; this.url = ''; this.code = null; this.music.stop(); }
  tick() {
    const { config: c, state: s, enabled } = this.get();
    if (!c || !s) return;
    const songOf = (id) => (c.countries.find((x) => x.id === id) || {}).song || '';
    const pts = s.points || {}, mode = (c.music && c.music.mode) || 'leader';
    let want = null, reason = '';
    if (!enabled) reason = 'off';
    else if (mode === 'off') reason = 'off';
    else if (this.paused) reason = 'paused';
    else if (!c.countries.some((x) => x.song)) reason = 'nosongs';
    else if (s.winner) { want = c.music.winnerSong !== false && songOf(s.winner) ? s.winner : null; if (!want) reason = 'winner'; }
    else {
      let lead = null, bs = 0, bestF = null, bf = 0;
      for (const x of c.countries) { const v = pts[x.id] || 0; if (v > bs) { bs = v; lead = x.id; } if (v > bf && x.song) { bf = v; bestF = x.id; } }
      const hold = Number(c.music.holdSec) || 0;
      const last = this.lastAdv && songOf(this.lastAdv) && (pts[this.lastAdv] || 0) > 0 ? this.lastAdv : null;
      if (mode === 'boost') {
        want = last || (songOf(lead) ? lead : bestF);
        if (hold > 0 && Date.now() - this.lastAdvAt > hold * 1000) want = null;
      } else want = songOf(lead) ? lead : bestF;
      if (!want) reason = bs > 0 ? 'nosongpts' : 'waiting';
    }
    const url = want ? songOf(want) : '', now = Date.now();
    if (url !== this.url) {
      if (!this.url || !url || s.winner || now - this.since > 6000) {
        this.url = url; this.code = want; this.since = now;
        if (url) this.music.play(url, 0, !!s.winner, 0); else this.music.stop();
      }
    } else if (url && !this.music.blocked && !this.music.isPlaying(url)) this.music.play(url, 0);   // رجّعها إذا وقفت لأي سبب
    if (!reason && url) reason = this.music.blocked ? 'blocked' : this.music.failed === url ? 'badfile' : this.music.volume <= 0 ? 'mute' : this.music.isPlaying(url) ? 'playing' : 'starting';
    this.reason = reason;
  }
  report() { return { reason: this.reason, country: this.code, url: this.url }; }
}

/* ============================ الاتصال بالسيرفر ============================ */
function connectEvents(handlers, isPanel) {
  const es = new EventSource('/events' + (isPanel ? '?panel=1' : ''));
  ['config', 'state', 'status', 'boost', 'win', 'reset', 'join', 'log', 'logs', 'gifts', 'ping', 'stopmusic', 'musicstate'].forEach((t) =>
    es.addEventListener(t, (e) => handlers[t] && handlers[t](JSON.parse(e.data))));
  es.onopen = () => handlers.open && handlers.open();
  es.onerror = () => handlers.error && handlers.error();
  return es;
}
async function api(path, body) {
  const r = await fetch('/api/' + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) });
  return r.json();
}
