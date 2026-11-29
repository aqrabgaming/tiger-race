/*
 * رسّام النمر — تشريح نمر بنغالي حقيقي بحركة جالوب:
 * جسم طويل وعضلي، كتف بارز، رأس كبير بخطم طويل وفرو خدود،
 * أرجل أمامية عريضة وخلفية بمفصل عرقوب، كفوف كبيرة، ذيل طويل بحلقات.
 * الجسم ملوّن بعلم الدولة مع خطوط النمر الحقيقية والبطن الأبيض.
 *
 * ويدعم أيضاً نمراً حقيقياً من ملف:
 *  - فيديو WebM شفاف، أو فيديو بشاشة خضراء/زرقاء (يُزال اللون تلقائياً)
 *  - صورة GIF أو WebP متحركة، أو شريط إطارات PNG
 */
const TigerArt = (() => {
  const BOX = { left: 260, right: 200, top: 165, bottom: 24 };
  const TAU = Math.PI * 2;
  const rnd = (i, s = 1) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
  const lerp = (a, b, t) => a + (b - a) * t;
  const dir = (a) => ({ x: Math.sin(a), y: Math.cos(a) });
  const add = (p, a, L) => ({ x: p.x + Math.sin(a) * L, y: p.y + Math.cos(a) * L });

  let furPat = null;
  function fur(ctx) {
    if (furPat) return furPat;
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d');
    for (let i = 0; i < 1600; i++) {
      const x = Math.random() * 128, y = Math.random() * 128, l = 2 + Math.random() * 4;
      g.strokeStyle = Math.random() < 0.45 ? `rgba(255,255,255,${0.12 + Math.random() * 0.25})` : `rgba(0,0,0,${0.12 + Math.random() * 0.28})`;
      g.lineWidth = 0.5 + Math.random() * 0.7;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x - l * 0.7, y + l * 0.5); g.stroke();
    }
    furPat = ctx.createPattern(c, 'repeat');
    return furPat;
  }

  /* ================= الوضعية ================= */
  function pose(p) {
    const s = Math.sin(p);
    const P = {
      p, s,
      bob: -6 * Math.sin(p + 0.35),
      pitch: 0.03 * Math.sin(p + 0.2),
      sx: 7 * s, rx: -7 * s,                    // تمدد/انقباض الظهر
      arch: Math.max(0, -s) * 8,                // تقوّس الظهر عند تجميع الأرجل
      headBob: 3 * Math.sin(p * 2 + 0.6),
      tail: [Math.sin(p), Math.sin(p + 0.9), Math.sin(p + 1.8)]
    };
    const F = { x: 64 + P.sx, y: -86 }, R = { x: -78 + P.rx, y: -88 };
    function front(q) {
      const ss = Math.sin(q), cc = Math.cos(q), sw = Math.max(0, cc);          // sw: الرجل بالهواء ترجع لقدام
      const up = 0.1 + 0.62 * ss;
      const fore = up + 0.32 * ss - 0.85 * sw;
      const meta = fore - 1.75 * sw * sw - 0.04;
      const E = add(F, up, 34), W = add(E, fore, 48), T = add(W, meta, 18);
      return { kind: 'front', pts: [F, E, W, T], widths: [48, 30, 19, 17], paw: meta, sw };
    }
    function rear(q) {
      const ss = Math.sin(q), cc = Math.cos(q), sw = Math.max(0, -cc);
      const th = 0.35 - 0.68 * ss;
      const bend = 1.0 - 0.7 * ss;
      const sh = th - bend - 0.55 * sw;
      const mt = sh + bend * 0.9 + 0.65 * sw;
      const K = add(R, th, 44), Hk = add(K, sh, 39), T = add(Hk, mt, 30);
      return { kind: 'rear', pts: [R, K, Hk, T], widths: [60, 27, 16, 15], paw: mt, sw };
    }
    P.near = [rear(p), front(p + 0.5)];
    P.far = [rear(p + 0.38), front(p + 0.9)];
    return P;
  }

  /* ================= أشكال ================= */
  function capsule(ctx, a, wa, b, wb) {
    const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
    ctx.beginPath();
    ctx.moveTo(a.x + nx * wa / 2, a.y + ny * wa / 2); ctx.lineTo(b.x + nx * wb / 2, b.y + ny * wb / 2);
    ctx.lineTo(b.x - nx * wb / 2, b.y - ny * wb / 2); ctx.lineTo(a.x - nx * wa / 2, a.y - ny * wa / 2);
    ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(a.x, a.y, wa / 2, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(b.x, b.y, wb / 2, 0, TAU); ctx.fill();
  }
  function bulge(ctx, a, b, t, w, len) { // عضلة على طول الجزء
    const c = { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) };
    const ang = Math.atan2(b.y - a.y, b.x - a.x);
    ctx.beginPath(); ctx.ellipse(c.x, c.y, len / 2, w / 2, ang, 0, TAU); ctx.fill();
  }
  function paw(ctx, L) {
    const T = L.pts[3];
    // اتجاه الكف: عمودي على المشط، مائل حسب طي الرجل
    const ang = (L.kind === 'front' ? -0.05 - L.sw * 1.2 : 0.05 - L.sw * 0.9);
    ctx.save(); ctx.translate(T.x + 3, T.y + 1); ctx.rotate(ang);
    ctx.beginPath(); ctx.ellipse(5, 0, L.kind === 'front' ? 18 : 16.5, 9.5, 0, 0, TAU); ctx.fill();
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(10 + i * 4.5 - 4, -3, 4.2, 0, TAU); ctx.fill(); }
    ctx.restore();
  }
  function leg(ctx, L) {
    const [A, B, C, D] = L.pts, [w0, w1, w2, w3] = L.widths;
    capsule(ctx, A, w0, B, w1);
    capsule(ctx, B, w1, C, w2);
    capsule(ctx, C, w2, D, w3);
    if (L.kind === 'front') { bulge(ctx, B, C, 0.28, 30, 34); }
    else { bulge(ctx, A, B, 0.45, 50, 52); bulge(ctx, B, C, 0.3, 24, 26); }
    paw(ctx, L);
  }
  function legStripes(ctx, L) {
    const [A, B, C] = L.pts;
    ctx.strokeStyle = 'rgba(14,8,4,0.85)'; ctx.lineCap = 'round';
    const bars = L.kind === 'front' ? [[B, C, [0.14, 0.34], 26, 3.6]] : [[B, C, [0.22, 0.48], 20, 3.4]];
    for (const [a, b, ts, w, lw] of bars) {
      const dx = b.x - a.x, dy = b.y - a.y, Ln = Math.hypot(dx, dy) || 1, nx = -dy / Ln, ny = dx / Ln, ux = dx / Ln, uy = dy / Ln;
      ts.forEach((t, i) => {
        const cx = lerp(a.x, b.x, t), cy = lerp(a.y, b.y, t), ww = w * (0.45 + rnd(i + t * 10) * 0.2);
        ctx.lineWidth = lw;
        ctx.beginPath(); ctx.moveTo(cx + nx * ww, cy + ny * ww); ctx.quadraticCurveTo(cx + ux * 4, cy + uy * 4, cx - nx * ww * 0.2, cy - ny * ww * 0.2); ctx.stroke();
      });
    }
  }
  function tailPts(P) {
    const [a, b, c] = P.tail, rx = P.rx;
    const p0 = { x: -104 + rx, y: -96 }, p1 = { x: -150 + rx, y: -98 + 5 * a }, p2 = { x: -192 + rx, y: -70 + 12 * b }, p3 = { x: -240 + rx, y: -84 + 18 * c };
    const pts = [];
    for (let i = 0; i <= 32; i++) {
      const t = i / 32, u = 1 - t;
      pts.push({ x: u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x, y: u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y, r: lerp(12, 7.5, t), t });
    }
    return pts;
  }
  function backY(x, P) { return -100 - 9 * Math.exp(-(((x - 40) / 45) ** 2)) - P.arch * Math.exp(-(((x + 30) / 70) ** 2)); }
  function bodyPath(ctx, P) {
    const { sx, rx, arch } = P;
    ctx.beginPath();
    ctx.moveTo(-100 + rx, -103 - arch * 0.5);
    ctx.bezierCurveTo(-70 + rx, -110 - arch, 8, -106 - arch * 0.6, 50 + sx, -112);
    ctx.bezierCurveTo(78 + sx, -112, 99 + sx, -98, 102 + sx, -80);
    ctx.bezierCurveTo(105 + sx, -64, 97 + sx, -53, 80 + sx, -51);
    ctx.bezierCurveTo(45, -47, -10, -55, -42 + rx * 0.5, -61);
    ctx.bezierCurveTo(-70 + rx, -64, -112 + rx, -66, -118 + rx, -86);
    ctx.bezierCurveTo(-120 + rx, -97, -112 + rx, -103, -100 + rx, -103 - arch * 0.5);
    ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-82 + rx, -78, 40, 28, -0.25, 0, TAU); ctx.fill();   // فخذ ضخم
    ctx.beginPath(); ctx.ellipse(66 + sx, -84, 30, 32, 0.3, 0, TAU); ctx.fill();      // كتف
  }

  const HS = 0.98;
  function headOrigin(P) { return { x: 104 + P.sx, y: -72 + P.headBob }; }
  function headPath(ctx, P) {
    const H = headOrigin(P);
    ctx.beginPath(); ctx.moveTo(30 + P.sx, -112); ctx.quadraticCurveTo(H.x - 14, H.y - 34, H.x + 6, H.y - 24); ctx.lineTo(H.x + 14, H.y + 26); ctx.lineTo(88 + P.sx, -50); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.translate(H.x, H.y); ctx.scale(HS, HS);
    ctx.beginPath();
    ctx.moveTo(-4, -22);
    ctx.bezierCurveTo(10, -34, 34, -35, 48, -25);
    ctx.bezierCurveTo(60, -21, 74, -15, 84, -9);
    ctx.bezierCurveTo(90, -6, 91, 3, 86, 6);
    ctx.bezierCurveTo(85, 14, 77, 20, 67, 19);
    ctx.bezierCurveTo(70, 24, 64, 30, 52, 29);
    ctx.bezierCurveTo(38, 30, 26, 34, 14, 33);
    // فرو الخدود المدبب
    ctx.lineTo(8, 41); ctx.lineTo(1, 31); ctx.lineTo(-9, 39); ctx.lineTo(-11, 27); ctx.lineTo(-22, 31); ctx.lineTo(-17, 17); ctx.lineTo(-26, 11); ctx.lineTo(-15, 3);
    ctx.bezierCurveTo(-15, -9, -12, -16, -4, -22);
    ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.ellipse(7, -27, 9, 11.5, -0.65, 0, TAU); ctx.fill();   // الأذن
    ctx.restore();
  }

  /* ================= التلوين ================= */
  function coat(ctx, flag, alpha, whites) {
    const X = -BOX.left, Y = -BOX.top, Wd = BOX.left + BOX.right, Hd = BOX.top + BOX.bottom;
    ctx.globalCompositeOperation = 'source-atop';
    const g = ctx.createLinearGradient(0, -120, 0, 0);
    g.addColorStop(0, '#e9882a'); g.addColorStop(0.55, '#db7016'); g.addColorStop(1, '#a9520e');
    ctx.fillStyle = g; ctx.fillRect(X, Y, Wd, Hd);
    if (flag && flag.width) { ctx.globalAlpha = alpha; ctx.drawImage(flag, -250, -140, 430, 152); ctx.globalAlpha = 1; }
    if (whites) whites();
    ctx.globalAlpha = 0.3; ctx.fillStyle = fur(ctx); ctx.fillRect(X, Y, Wd, Hd); ctx.globalAlpha = 1;
  }
  function shade(ctx, P) {
    ctx.globalCompositeOperation = 'source-atop';
    const X = -BOX.left, Y = -BOX.top, Wd = BOX.left + BOX.right, Hd = BOX.top + BOX.bottom;
    const g = ctx.createLinearGradient(0, -118, 0, 18);
    g.addColorStop(0, 'rgba(255,240,220,0.28)'); g.addColorStop(0.22, 'rgba(255,255,255,0.05)');
    g.addColorStop(0.5, 'rgba(0,0,0,0.04)'); g.addColorStop(0.7, 'rgba(0,0,0,0.26)'); g.addColorStop(1, 'rgba(0,0,0,0.5)');
    ctx.fillStyle = g; ctx.fillRect(X, Y, Wd, Hd);
    // إضاءة العضلات
    for (const [x, y, r] of [[60 + P.sx, -96, 34], [-80 + P.rx, -92, 38]]) {
      const rg = ctx.createRadialGradient(x, y, 0, x, y, r);
      rg.addColorStop(0, 'rgba(255,235,200,0.22)'); rg.addColorStop(1, 'rgba(255,235,200,0)');
      ctx.fillStyle = rg; ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    // تجويف خلف الكتف وأمام الفخذ
    for (const [x, y, r] of [[28 + P.sx * 0.5, -66, 26], [-40 + P.rx * 0.5, -64, 22]]) {
      const rg = ctx.createRadialGradient(x, y, 0, x, y, r);
      rg.addColorStop(0, 'rgba(0,0,0,0.16)'); rg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = rg; ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
  }

  // خطوط نمر حقيقية: غير منتظمة، متدببة، متشعبة ومزدوجة أحياناً
  function stripe(ctx, x0, y0, len, w, slant, wob, seed) {
    const n = 7, left = [], right = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, ww = w * (1 - t) ** 0.8 * (0.8 + rnd(seed + i, 7) * 0.45);
      const cx = x0 + slant * t * len + Math.sin(t * 3 + seed) * wob, cy = y0 + t * len;
      left.push([cx - ww / 2, cy]); right.push([cx + ww / 2, cy]);
    }
    ctx.beginPath(); ctx.moveTo(...left[0]);
    left.forEach((p) => ctx.lineTo(...p)); right.reverse().forEach((p) => ctx.lineTo(...p));
    ctx.closePath(); ctx.fill();
  }
  function bodyStripes(ctx, P) {
    ctx.fillStyle = 'rgba(14,8,4,0.88)';
    let x = -112, i = 0;
    while (x < 72) {
      const t = (x + 112) / 180, shift = lerp(P.rx, P.sx, t);
      const sx = x + shift, top = backY(x, P) - 14;
      const len = 24 + rnd(i, 2) * 24 + (x > 20 ? -6 : 0);
      const w = 6 + rnd(i, 3) * 5;
      stripe(ctx, sx, top, len + 14, w, -0.12 - rnd(i, 4) * 0.12, 2 + rnd(i, 5) * 3, i);
      const rump = x < -72;
      if (!rump && rnd(i, 6) > 0.6) stripe(ctx, sx + w * 0.9, top + 6, len * 0.55, w * 0.55, -0.2, 2, i + 50);   // خط مزدوج
      if (!rump && rnd(i, 8) > 0.55) { // شعبة
        const by = top + 14 + len * 0.4;
        stripe(ctx, sx - 2, by, 12 + rnd(i, 9) * 8, w * 0.7, -0.7, 1, i + 90);
      }
      if (rnd(i, 10) > 0.45 && x > -60 && x < 60) stripe(ctx, sx + 4, -63 + rnd(i, 11) * 5, 10 + rnd(i, 12) * 6, w * 0.6, 0.15, 1, i + 120); // من البطن
      x += 11 + rnd(i, 1) * 7; i++;
    }
    // خطوط الفخذ المائلة
    ctx.strokeStyle = 'rgba(14,8,4,0.85)'; ctx.lineCap = 'round';
    for (let k = 2; k < 4; k++) {
      ctx.lineWidth = 4.2 - k * 0.5;
      ctx.beginPath(); ctx.ellipse(-84 + P.rx, -76, 16 + k * 9, 12 + k * 7, -0.25, Math.PI * 1.05 + k * 0.05, Math.PI * 1.75 - k * 0.08); ctx.stroke();
    }
  }
  function headStripes(ctx, P) {
    const H = headOrigin(P);
    ctx.save(); ctx.translate(H.x, H.y); ctx.scale(HS, HS);
    ctx.fillStyle = 'rgba(14,8,4,0.88)';
    // الجبين
    stripe(ctx, 22, -32, 12, 4.5, 0.1, 0.5, 1); stripe(ctx, 30, -33, 11, 4, 0.05, 0.5, 2); stripe(ctx, 38, -31, 9, 3.6, 0, 0.5, 3); stripe(ctx, 14, -30, 12, 4.5, 0.25, 0.5, 4);
    // الخد
    ctx.strokeStyle = 'rgba(14,8,4,0.85)'; ctx.lineCap = 'round';
    for (const [x1, y1, cx, cy, x2, y2, w] of [[2, 0, 12, 1, 26, 6, 2.6], [0, 10, 10, 11, 24, 15, 2.6], [8, 21, 14, 21, 22, 23, 2.2], [12, -16, 20, -13, 32, -9, 2.4]]) {
      ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(cx, cy, x2, y2); ctx.stroke();
    }
    ctx.restore();
  }
  function tailStripes(ctx, P) {
    const pts = tailPts(P);
    ctx.strokeStyle = 'rgba(14,8,4,0.9)'; ctx.lineCap = 'butt';
    for (const t of [0.22, 0.36, 0.5, 0.63, 0.75]) {
      const k = Math.round(t * 32), q = pts[k], a = pts[k - 1], b = pts[k + 1];
      const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
      ctx.lineWidth = 6 + t * 3;
      ctx.beginPath(); ctx.moveTo(q.x - nx * q.r * 1.3, q.y - ny * q.r * 1.3); ctx.lineTo(q.x + nx * q.r * 1.3 - dx / L * 2, q.y + ny * q.r * 1.3 - dy / L * 2); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(14,8,4,0.95)';
    for (const q of pts) if (q.t > 0.86) { ctx.beginPath(); ctx.arc(q.x, q.y, q.r + 0.6, 0, TAU); ctx.fill(); }
  }
  function whiteMarks(ctx, P) { // البطن والصدر والذقن أبيض كالنمر الحقيقي
    const H = headOrigin(P);
    ctx.fillStyle = 'rgba(255,250,240,0.55)';
    ctx.beginPath(); ctx.ellipse(22, -54, 64, 8, 0.05, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(94 + P.sx, -60, 9, 10, 0.3, 0, TAU); ctx.fill();
    ctx.save(); ctx.translate(H.x, H.y); ctx.scale(HS, HS);
    ctx.fillStyle = 'rgba(255,252,245,0.85)';
    ctx.beginPath(); ctx.ellipse(70, 9, 17, 10.5, -0.15, 0, TAU); ctx.fill();   // الخطم
    ctx.beginPath(); ctx.ellipse(54, 25, 12, 6, 0, 0, TAU); ctx.fill();          // الذقن
    ctx.beginPath(); ctx.ellipse(34, 18, 22, 11, 0.15, 0, TAU); ctx.fill();      // الخد
    ctx.beginPath(); ctx.ellipse(48, -21, 9, 4, -0.25, 0, TAU); ctx.fill();      // فوق العين
    ctx.beginPath(); ctx.ellipse(-6, 26, 12, 8, 0.4, 0, TAU); ctx.fill();        // الفرو
    ctx.restore();
  }

  function face(ctx, P, mood) {
    const H = headOrigin(P);
    ctx.globalCompositeOperation = 'source-over';
    ctx.save(); ctx.translate(H.x, H.y); ctx.scale(HS, HS);
    // ظهر الأذن الأسود مع البقعة البيضاء
    ctx.strokeStyle = 'rgba(16,10,6,0.85)'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.ellipse(7, -27, 8, 10.5, -0.65, Math.PI * 0.9, Math.PI * 1.9); ctx.stroke();
    ctx.fillStyle = 'rgba(60,30,20,0.55)'; ctx.beginPath(); ctx.ellipse(9, -25, 4, 6, -0.65, 0, TAU); ctx.fill();
    // العين
    ctx.fillStyle = '#140a04'; ctx.beginPath(); ctx.ellipse(50, -13, 7.6, 4.4, -0.14, 0, TAU); ctx.fill();
    ctx.fillStyle = '#e8b030'; ctx.beginPath(); ctx.ellipse(50.6, -13.2, 5.6, 3.3, -0.14, 0, TAU); ctx.fill();
    const ig = ctx.createRadialGradient(52, -13, 0, 51, -13, 5); ig.addColorStop(0, '#f9d870'); ig.addColorStop(1, 'rgba(160,90,10,0.6)');
    ctx.fillStyle = ig; ctx.beginPath(); ctx.ellipse(50.6, -13.2, 5.4, 3.2, -0.14, 0, TAU); ctx.fill();
    ctx.fillStyle = '#0a0502'; ctx.beginPath(); ctx.arc(52, -13.2, 2.2, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.beginPath(); ctx.arc(53.2, -14.4, 1, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#140a04'; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(56, -11); ctx.quadraticCurveTo(60, -8, 62, -3); ctx.stroke();          // خط الدمعة
    ctx.beginPath(); ctx.moveTo(42, -15); ctx.lineTo(37, -17); ctx.stroke();
    ctx.strokeStyle = 'rgba(20,10,5,0.55)'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(40, -20); ctx.quadraticCurveTo(52, -24, 62, -18); ctx.stroke();   // الحاجب
    // الأنف
    ctx.fillStyle = '#c47a6c'; ctx.beginPath(); ctx.moveTo(81, -6); ctx.quadraticCurveTo(91, -6, 89, 1); ctx.quadraticCurveTo(86, 5, 82, 3); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#2a1410'; ctx.beginPath(); ctx.ellipse(86.5, 0, 2, 1.4, 0.4, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(40,20,10,0.6)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(60, -16); ctx.quadraticCurveTo(72, -12, 82, -6); ctx.stroke();
    // نقاط الشوارب
    ctx.fillStyle = 'rgba(30,15,8,0.7)';
    for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.arc(64 + k * 4 + r, 6 + r * 3.5, 0.9, 0, TAU); ctx.fill(); }
    // الفم
    ctx.strokeStyle = '#1e0e08'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(86, 5); ctx.lineTo(85, 10);
    if (mood > 0.5) ctx.quadraticCurveTo(70, 30, 52, 17); else ctx.quadraticCurveTo(72, 19, 56, 16);
    ctx.stroke();
    if (mood > 0.5) { // زئير: فم مفتوح وأنياب
      ctx.fillStyle = '#4a0c10'; ctx.beginPath(); ctx.moveTo(84, 10); ctx.quadraticCurveTo(70, 34, 52, 17); ctx.quadraticCurveTo(68, 20, 84, 10); ctx.fill();
      ctx.fillStyle = '#c0404a'; ctx.beginPath(); ctx.ellipse(66, 22, 9, 3, 0.4, 0, TAU); ctx.fill();
      ctx.fillStyle = '#fffaf0';
      ctx.beginPath(); ctx.moveTo(80, 11); ctx.lineTo(78, 20); ctx.lineTo(76, 12); ctx.fill();
      ctx.beginPath(); ctx.moveTo(70, 26); ctx.lineTo(71, 19); ctx.lineTo(74, 25); ctx.fill();
    }
    // الشوارب
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 0.8;
    for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(70 + (i % 3) * 3, 7 + i * 1.6); ctx.quadraticCurveTo(86, 5 + i * 3, 98, 4 + i * 5); ctx.stroke(); }
    ctx.restore();
  }

  /* ================= كلاس النمر المرسوم ================= */
  class Tiger {
    constructor() { this.far = document.createElement('canvas'); this.near = document.createElement('canvas'); this.s = 0; }
    size(s) {
      if (this.s === s) return; this.s = s;
      for (const c of [this.far, this.near]) { c.width = Math.ceil((BOX.left + BOX.right) * s); c.height = Math.ceil((BOX.top + BOX.bottom) * s); }
    }
    draw(ctx, x, groundY, scale, phase, flag, opt = {}) {
      this.size(Math.round(scale * 100) / 100);
      const s = this.s, P = pose(phase), alpha = opt.flagAlpha ?? 0.66, stripes = opt.stripes !== false;
      const prep = (c) => { const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, c.width, c.height); g.setTransform(s, 0, 0, s, BOX.left * s, BOX.top * s); g.translate(0, P.bob - 13); g.rotate(P.pitch); g.fillStyle = '#000'; return g; };

      // الأرجل البعيدة
      const f = prep(this.far);
      P.far.forEach((L) => leg(f, L));
      const H = headOrigin(P); f.beginPath(); f.ellipse(H.x + 14, H.y - 22, 6.5, 8.5, -0.65, 0, TAU); f.fill();
      coat(f, flag, alpha);
      if (stripes) P.far.forEach((L) => legStripes(f, L));
      f.fillStyle = 'rgba(0,0,0,0.42)'; f.fillRect(-BOX.left, -BOX.top, BOX.left + BOX.right, BOX.top + BOX.bottom);

      // الجسم
      const n = prep(this.near);
      for (const q of tailPts(P)) { n.beginPath(); n.arc(q.x, q.y, q.r, 0, TAU); n.fill(); }
      bodyPath(n, P); headPath(n, P); P.near.forEach((L) => leg(n, L));
      coat(n, flag, alpha, () => whiteMarks(n, P));
      if (stripes) { bodyStripes(n, P); headStripes(n, P); tailStripes(n, P); P.near.forEach((L) => legStripes(n, L)); }
      shade(n, P);
      face(n, P, opt.mood || 0);

      const ox = x - BOX.left * s, oy = groundY - BOX.top * s;
      ctx.drawImage(this.far, ox, oy);
      ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 7 * s; ctx.shadowOffsetY = 2 * s;
      ctx.drawImage(this.near, ox, oy); ctx.restore();
    }
  }

  /* ================= نمر حقيقي من ملف ================= */
  class MediaAnimal {
    // type: sprite | gif | video ; key: none | green | blue
    constructor(src, type, opt = {}) {
      this.type = type; this.frames = Math.max(1, opt.frames | 0 || 1); this.fps = Number(opt.fps) || 14; this.key = opt.key || 'none'; this.mirror = !!opt.mirror;
      this.ready = false; this.keyed = document.createElement('canvas'); this.keyedAt = -1;
      this.buf = document.createElement('canvas');
      const ext = (src.split('?')[0].split('.').pop() || '').toLowerCase();
      if (type === 'video') {
        const v = document.createElement('video'); v.src = src; v.loop = true; v.muted = true; v.playsInline = true; v.autoplay = true;
        v.oncanplay = () => { this.ready = true; v.play().catch(() => {}); }; v.load(); this.el = v;
      } else if ((ext === 'gif' || ext === 'webp' || ext === 'apng') && 'ImageDecoder' in window) {
        this.type = 'gif'; this.loadAnimated(src, ext);
      } else {
        const img = new Image(); img.onload = () => { this.ready = true; };
        img.onerror = () => { if (opt.fallback && img.src !== opt.fallback) img.src = opt.fallback; };
        img.src = src; this.el = img; this.type = 'sprite';
      }
      this.warp = opt.warp || { legTop: 0.58, split: 0.55, swing: 0.07 };
      this.rig = opt.rig || null; this.rigBuilt = false;
    }
    /* ------ تحريك صورة حقيقية بالعظام: كل رجل قطعتين (فخذ/ساق) تدور حول مفصلها ------ */
    buildRig(img) {
      const W = img.width, H = img.height, R = this.rig;
      const cv = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
      const body = cv(W, H), bg = body.getContext('2d'); bg.drawImage(img, 0, 0);
      const feather = (c, f) => { const g = c.getContext('2d'); g.globalCompositeOperation = 'destination-in'; const gr = g.createLinearGradient(0, 0, 0, c.height); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(Math.min(1, f / c.height), 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,1)'); g.fillStyle = gr; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'source-over'; };
      const piece = (x0, x1, y0, y1, f, cx, hw) => {
        const c = cv(x1 - x0, y1 - y0); c.getContext('2d').drawImage(img, x0, y0, x1 - x0, y1 - y0, 0, 0, x1 - x0, y1 - y0);
        if (f > 0) feather(c, f);
        if (f > 0 && hw) { // الجزء العلوي المتداخل مع الجسم: نخلّيه بعرض الرجل فقط حتى ما يبين كمربع
          const m = cv(c.width, c.height), mg = m.getContext('2d'), w = c.width, cl = (v) => Math.min(1, Math.max(0, v / w));
          mg.fillStyle = '#000'; mg.fillRect(0, f, w, c.height - f);
          const gr = mg.createLinearGradient(0, 0, w, 0), rx = cx - x0;
          const st = [[cl(rx - hw * 1.25), 0], [cl(rx - hw * 0.65), 1], [cl(rx + hw * 0.65), 1], [cl(rx + hw * 1.25), 0]];
          st.sort((p, q) => p[0] - q[0]).forEach(([o, a]) => gr.addColorStop(o, `rgba(0,0,0,${a})`));
          mg.fillStyle = gr; mg.fillRect(0, 0, w, f + 1);
          const g2 = c.getContext('2d'); g2.globalCompositeOperation = 'destination-in'; g2.drawImage(m, 0, 0); g2.globalCompositeOperation = 'source-over';
        }
        return { c, x: x0, y: y0 };
      };
      const legs = R.legs.map((L) => {
        const x0 = L.x0 * W, x1 = L.x1 * W, cut = L.cut * H, knee = L.knee[1] * H, ov = H * 0.06, ov2 = H * 0.035;
        { // نشيل الرجل الأصلية من الجسم بحواف ناعمة (بعرض الرجل فقط قرب الصدر/البطن)
          const z = H * 0.09, cx = L.hip[0] * W, hw = (L.w || 0.12) * W / 2, m = cv(W, H), mg = m.getContext('2d');
          const gr0 = mg.createLinearGradient(0, cut + z * 0.15, 0, cut + z * 0.6); gr0.addColorStop(0, 'rgba(0,0,0,0)'); gr0.addColorStop(1, '#000');
          mg.fillStyle = gr0; mg.fillRect(x0, cut, x1 - x0, H - cut);
          const gh = mg.createLinearGradient(cx - hw * 1.3, 0, cx + hw * 1.3, 0);
          gh.addColorStop(0, 'rgba(0,0,0,0)'); gh.addColorStop(0.22, 'rgba(0,0,0,1)'); gh.addColorStop(0.78, 'rgba(0,0,0,1)'); gh.addColorStop(1, 'rgba(0,0,0,0)');
          const band = cv(W, z + 8), bgc = band.getContext('2d'); bgc.fillStyle = gh; bgc.fillRect(0, 0, W, z + 8);
          const gv = bgc.createLinearGradient(0, 0, 0, z * 0.6); gv.addColorStop(0, 'rgba(0,0,0,0)'); gv.addColorStop(1, 'rgba(0,0,0,1)');
          bgc.globalCompositeOperation = 'destination-in'; bgc.fillStyle = gv; bgc.fillRect(0, 0, W, z + 8);
          mg.save(); mg.beginPath(); mg.rect(x0, 0, x1 - x0, H); mg.clip(); mg.drawImage(band, 0, cut - 8); mg.restore();
          bg.globalCompositeOperation = 'destination-out'; bg.drawImage(m, 0, 0); bg.globalCompositeOperation = 'source-over';
        }
        // قناع على شكل الرجل (كبسولة ناعمة): يشيل أي شي مو من الرجل، ويخلي أطراف المفصل ناعمة
        const hw = (L.w || 0.12) * W / 2, kx = L.knee[0] * W, paw = [(L.paw || [L.knee[0], 0.97])[0] * W, (L.paw || [L.knee[0], 0.97])[1] * H];
        const shape = (pc, pts, width, endR, fadeBottom) => {
          const m = cv(pc.c.width, pc.c.height), mg = m.getContext('2d');
          mg.translate(-pc.x, -pc.y); mg.filter = `blur(${Math.max(1, hw * 0.08)}px)`;
          mg.strokeStyle = '#000'; mg.fillStyle = '#000'; mg.lineWidth = width; mg.lineCap = 'round'; mg.lineJoin = 'round';
          mg.beginPath(); pts.forEach((p, i) => (i ? mg.lineTo(p[0], p[1]) : mg.moveTo(p[0], p[1]))); mg.stroke();
          if (endR) { const e = pts[pts.length - 1]; mg.beginPath(); mg.ellipse(e[0], e[1] - endR * 0.3, endR * 1.25, endR, 0, 0, Math.PI * 2); mg.fill(); }
          mg.filter = 'none'; mg.setTransform(1, 0, 0, 1, 0, 0);
          if (fadeBottom) { // نهاية الفخذ تذوب بنعومة فوق الساق
            const gv = mg.createLinearGradient(0, m.height - fadeBottom, 0, m.height); gv.addColorStop(0, 'rgba(0,0,0,1)'); gv.addColorStop(1, 'rgba(0,0,0,0)');
            mg.globalCompositeOperation = 'destination-in'; mg.fillStyle = gv; mg.fillRect(0, 0, m.width, m.height);
          }
          const g2 = pc.c.getContext('2d'); g2.globalCompositeOperation = 'destination-in'; g2.drawImage(m, 0, 0); g2.globalCompositeOperation = 'source-over';
          return pc;
        };
        const ex = W * 0.03, px0 = Math.max(0, x0 - ex), px1 = Math.min(W, x1 + ex);   // القطعة أعرض من منطقتها، والكبسولة بتحددها
        const up = piece(px0, px1, Math.max(0, cut - ov), Math.min(H, knee + ov2), ov, L.hip[0] * W, hw);
        // الجزء الأعلى (فوق خط القص) محكوم بقناع الأفقي، والباقي بكبسولة من الورك للركبة
        shape(up, [[L.hip[0] * W, cut - ov * 2], [L.hip[0] * W, cut], [kx, knee + ov2 * 2]], hw * 2.3, 0, ov2 * 1.4);
        const lo = shape(piece(px0, px1, knee - ov2, H, ov2 * 1.2), [[kx, knee - ov2 * 2], paw], hw * 1.75, hw * 0.92, 0);
        return {
          ...L, upper: up, lower: lo,
          hip: [L.hip[0] * W, L.hip[1] * H], kn: [L.knee[0] * W, knee], paw: [(L.paw || [L.knee[0], 0.97])[0] * W, (L.paw || [L.knee[0], 0.97])[1] * H]
        };
      });
      // الرأس: قطعة منفصلة حتى يمد رقبته لقدام وهو راكض
      let head = null;
      if (R.head) {
        const Hd = R.head, hx1 = Hd.x1 * W, hy1 = Hd.y1 * H, cx = Hd.clearX * W, cy = Hd.clearY * H;
        const c = cv(hx1, hy1), hg = c.getContext('2d'); hg.drawImage(img, 0, 0, hx1, hy1, 0, 0, hx1, hy1);
        const m = cv(hx1, hy1), mg = m.getContext('2d');
        const gh = mg.createLinearGradient(0, 0, hx1, 0); gh.addColorStop(0, '#000'); gh.addColorStop(Math.min(1, (cx + W * 0.005) / hx1), '#000'); gh.addColorStop(1, 'rgba(0,0,0,0)');
        mg.fillStyle = gh; mg.fillRect(0, 0, hx1, hy1);
        const gv = mg.createLinearGradient(0, 0, 0, hy1); gv.addColorStop(0, '#000'); gv.addColorStop(Math.min(1, (cy - H * 0.01) / hy1), '#000'); gv.addColorStop(1, 'rgba(0,0,0,0)');
        mg.globalCompositeOperation = 'destination-in'; mg.fillStyle = gv; mg.fillRect(0, 0, hx1, hy1);
        hg.globalCompositeOperation = 'destination-in'; hg.drawImage(m, 0, 0);
        // نشيل الرأس الأصلي من الجسم بحواف ناعمة
        const k = cv(W, H), kg = k.getContext('2d');
        const kh = kg.createLinearGradient(0, 0, cx, 0); kh.addColorStop(0, '#000'); kh.addColorStop(0.9, '#000'); kh.addColorStop(1, 'rgba(0,0,0,0)');
        kg.fillStyle = kh; kg.fillRect(0, 0, cx, cy);
        const kv = kg.createLinearGradient(0, 0, 0, cy); kv.addColorStop(0, '#000'); kv.addColorStop(0.88, '#000'); kv.addColorStop(1, 'rgba(0,0,0,0)');
        kg.globalCompositeOperation = 'destination-in'; kg.fillStyle = kv; kg.fillRect(0, 0, W, H);
        // نخفض خط الرقبة العلوي حتى ينحدر بنعومة من الكتف للرأس الممدود
        if (Hd.neck) { kg.globalCompositeOperation = 'source-over'; kg.filter = 'blur(3px)'; kg.fillStyle = '#000'; kg.beginPath(); kg.moveTo(cx - W * 0.03, -5); kg.lineTo(Hd.neck[0] * W, -5); kg.lineTo(Hd.neck[0] * W, Hd.neck[1] * H); kg.lineTo(cx - W * 0.03, Hd.neck[2] * H); kg.closePath(); kg.fill(); kg.filter = 'none'; }
        bg.globalCompositeOperation = 'destination-out'; bg.drawImage(k, 0, 0); bg.globalCompositeOperation = 'source-over';
        head = { c, pivot: [Hd.pivot[0] * W, Hd.pivot[1] * H] };
      }
      this.rigBuilt = true;
      return { body, legs, head };
    }
    // "يلبس" العلم على النمر: لون العلم × إضاءة وخطوط الصورة الأصلية (العلم بيتحرك مع الجسم والأرجل)
    static tintData(d, fd, fa) {
      for (let i = 0; i < d.length; i += 4) {
        if (!d[i + 3]) continue;
        const L = (d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11) / 255;
        let k = L * 1.8 + 0.05; const spec = k > 1 ? (k - 1) * 90 : 0; if (k > 1) k = 1;
        for (let c = 0; c < 3; c++) { const t = Math.min(255, fd[i + c] * k + spec); d[i + c] = d[i + c] + (t - d[i + c]) * fa; }
      }
    }
    flagData(flag, w, h, box, mirror, extend) {
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const g = c.getContext('2d', { willReadFrequently: true });
      const [bx, by, bw, bh] = box || [0, 0, w, h];
      if (mirror) { // العلم بيظهر بالاتجاه الصحيح بعد قلب صورة النمر
        const fc = document.createElement('canvas'); fc.width = Math.max(1, Math.round(bw)); fc.height = Math.max(1, Math.round(bh)); const fg = fc.getContext('2d');
        fg.translate(fc.width, 0); fg.scale(-1, 1); fg.drawImage(flag, 0, 0, fc.width, fc.height); g.drawImage(fc, bx, by, bw, bh);
      } else g.drawImage(flag, bx, by, bw, bh);
      if (extend && bx + bw < w) g.drawImage(c, bx + bw - 2, 0, 2, h, bx + bw, 0, w - bx - bw, h);   // الذيل بياخد لون طرف العلم
      return g.getImageData(0, 0, w, h).data;
    }
    alphaBox(img) {
      if (this._box) return this._box;
      const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
      const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0);
      const d = g.getImageData(0, 0, c.width, c.height).data; let x0 = c.width, y0 = c.height, x1 = 0, y1 = 0;
      for (let y = 0; y < c.height; y += 2) for (let x = 0; x < c.width; x += 2) if (d[(y * c.width + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      return (this._box = x1 > x0 ? [x0, y0, x1 - x0, y1 - y0] : [0, 0, c.width, c.height]);
    }
    // ذيل نمر حقيقي الشكل (بألوان الفرو والحلقات السودا) وبيتلوّن بنفس العلم
    makeTail(img, flag, fa) {
      const W = img.width, H = img.height, T = this.rig.tail, cw = Math.round(W * 1.65);
      const c = document.createElement('canvas'); c.width = cw; c.height = H;
      const g = c.getContext('2d', { willReadFrequently: true });
      const R0 = [T.root[0] * W, T.root[1] * H], len = T.len * W;
      const P = [R0, [R0[0] + len * 0.35, R0[1] + H * 0.10], [R0[0] + len * 0.72, R0[1] + H * 0.12], [R0[0] + len, R0[1] - H * 0.02]];
      const at = (t) => { const u = 1 - t; return [0, 1].map((k) => u * u * u * P[0][k] + 3 * u * u * t * P[1][k] + 3 * u * t * t * P[2][k] + t * t * t * P[3][k]); };
      const r0 = H * (T.thick || 0.042), r1 = r0 * 0.55, N = 90;
      for (let i = 0; i <= N; i++) { // الفرو: برتقالي من فوق وفاتح من تحت
        const t = i / N, [x, y] = at(t), r = r0 + (r1 - r0) * t;
        const gr = g.createLinearGradient(x, y - r, x, y + r); gr.addColorStop(0, '#b8691f'); gr.addColorStop(0.45, '#d58a35'); gr.addColorStop(1, '#efe2cc');
        g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
      }
      [0.2, 0.33, 0.45, 0.56, 0.66, 0.75, 0.83].forEach((t0, k) => { // حلقات سودا
        const [x, y] = at(t0), [x2, y2] = at(Math.min(1, t0 + 0.01)), a = Math.atan2(y2 - y, x2 - x), r = (r0 + (r1 - r0) * t0) * 1.05;
        g.save(); g.translate(x, y); g.rotate(a + 0.25); g.fillStyle = 'rgba(20,12,6,0.92)';
        g.beginPath(); g.ellipse(0, 0, r * (0.28 + k * 0.04), r, 0, 0, Math.PI * 2); g.fill(); g.restore();
      });
      for (let i = Math.round(N * 0.88); i <= N; i++) { const t = i / N, [x, y] = at(t); g.fillStyle = '#140c06'; g.beginPath(); g.arc(x, y, (r0 + (r1 - r0) * t) * 1.02, 0, Math.PI * 2); g.fill(); }
      g.globalCompositeOperation = 'source-atop';
      for (let i = 0; i < 500; i++) { const t = Math.random(), [x, y] = at(t), r = r0 + (r1 - r0) * t, yy = y + (Math.random() * 2 - 1) * r; g.strokeStyle = Math.random() < 0.5 ? 'rgba(255,255,255,0.18)' : 'rgba(0,0,0,0.18)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(x, yy); g.lineTo(x + 3, yy + 1); g.stroke(); }
      const sh = g.createLinearGradient(0, R0[1] - r0 * 2, 0, R0[1] + H * 0.16); sh.addColorStop(0, 'rgba(255,255,255,0.12)'); sh.addColorStop(1, 'rgba(0,0,0,0.25)');
      g.fillStyle = sh; g.fillRect(0, 0, cw, H); g.globalCompositeOperation = 'source-over';
      if (flag && flag.width && fa > 0) {
        try { const id = g.getImageData(0, 0, cw, H); MediaAnimal.tintData(id.data, this.flagData(flag, cw, H, this.alphaBox(img), this.mirror, true), fa); g.putImageData(id, 0, 0); } catch (e) { /* بدون تلوين */ }
      }
      return { c, root: R0 };
    }
    tinted(flag, fa) { // صورة النمر ملوّنة بالعلم + عظامها (مرة وحدة لكل علم)
      this._tint = this._tint || new Map();
      const key = flag ? (flag._tid = flag._tid || Math.random().toString(36).slice(2)) + '|' + (flag.dataset.v || '') + '|' + fa : 'none';
      if (this._tint.has(key)) return this._tint.get(key);
      const img = this.el; let src = img;
      if (flag && flag.width && fa > 0) {
        try {
          const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
          const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0);
          const id = g.getImageData(0, 0, c.width, c.height);
          MediaAnimal.tintData(id.data, this.flagData(flag, c.width, c.height, this.alphaBox(img), this.mirror), fa);
          g.putImageData(id, 0, 0); src = c;
        } catch (e) { console.warn('tint failed', e); }
      }
      const res = this.rig ? this.buildRig(src) : { img: src };
      if (this.rig && this.rig.tail) res.tail = this.makeTail(img, flag, fa);
      this._tint.set(key, res);
      if (this._tint.size > 40) this._tint.delete(this._tint.keys().next().value);
      return res;
    }
    drawRig(g, w, h, phase, data) {
      const W = this.el.width, H = this.el.height, R = this.rig, ph = phase * (R.speed || 1.2);
      const rot = (v, a) => [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a)];
      const cyc = ((ph / (Math.PI * 2)) % 1 + 1) % 1;
      // ميلان الجسم متزامن مع الخطوة: المقدمة بترتفع لما الأرجل الخلفية عم تدفع، وبتنزل لما الأمامية بتنزل على الأرض
      const tilt = (R.tilt ?? 0.09) + (R.pitch ?? 0.045) * Math.cos(Math.PI * 2 * (cyc - 0.22));
      const piv = [W * 0.25, H * 0.95];
      const G = (p) => { const r = rot([p[0] - piv[0], p[1] - piv[1]], tilt); return [r[0] + piv[0], r[1] + piv[1]]; };
      // ركض جالوب حقيقي: كل رجل بتقضي ~36% من الدورة على الأرض (بتدفع لورا) والباقي بالهوا (بتنطوي وبترجع لقدام)
      // ترتيب نزول الأرجل: خلفية قريبة ← خلفية بعيدة ← أمامية قريبة ← أمامية بعيدة (متل القطط الكبيرة)
      const STANCE = R.stance ?? 0.36, A = R.swing ?? 0.55;
      const poses = data.legs.map((L) => {
        const t = ((cyc - L.off) % 1 + 1) % 1;
        let ang, flex;
        if (t < STANCE) { const u = t / STANCE; ang = A * (1 - 2 * u); flex = 0; }
        else { const u = (t - STANCE) / (1 - STANCE); ang = -A + 2 * A * (0.5 - 0.5 * Math.cos(Math.PI * u)); flex = Math.pow(Math.sin(Math.PI * u), 1.2); }
        const au = ang * (L.front ? 1 : 0.9) + (L.bias || 0);
        const al = au - (R.flex ?? 0.95) * flex * (L.front ? 1.15 : 0.8);
        const st = L.stretch || 1, lift = -H * 0.05 * flex;
        const kd = rot([L.kn[0] - L.hip[0], (L.kn[1] - L.hip[1]) * st], au), kn = [L.hip[0] + kd[0], L.hip[1] + kd[1]];
        const pd = rot([L.paw[0] - L.kn[0], (L.paw[1] - L.kn[1]) * st], al), paw = [kn[0] + pd[0], kn[1] + pd[1] + lift];
        return { L, au, al, st, lift, kn, paw, stance: t < STANCE };
      });
      // الأرجل تلامس الأرض: ننزّل/نرفع الجسم حتى أوطى كف يكون على خط الأرض
      let maxY = -1e9; const onGround = poses.filter((P) => P.stance); (onGround.length ? onGround : poses).forEach((P) => { const y = G(P.paw)[1]; if (y > maxY) maxY = y; });
      if (!onGround.length) maxY += H * 0.02; // لحظة الطيران: النمر بيرتفع شوي عن الأرض
      g.save(); g.scale(w / W, h / H);
      g.translate(0, H * 0.985 - maxY);
      g.translate(piv[0], piv[1]); g.rotate(tilt); g.translate(-piv[0], -piv[1]);
      const drawLeg = (P) => {
        const { L, au, al, st, lift, kn } = P, [hx, hy] = L.hip;
        g.save(); g.translate(hx, hy + lift); g.rotate(au); g.scale(1, st); g.translate(-hx, -hy); g.drawImage(L.upper.c, L.upper.x, L.upper.y); g.restore();
        g.save(); g.translate(kn[0], kn[1] + lift); g.rotate(al); g.scale(1, st); g.translate(-L.kn[0], -L.kn[1]); g.drawImage(L.lower.c, L.lower.x, L.lower.y); g.restore();
      };
      g.filter = 'brightness(0.78)'; poses.filter((P) => P.L.far).forEach(drawLeg); g.filter = 'none';
      if (data.tail) { // الذيل: ممدود لورا ويتمايل مع الركض
        const [rx, ry] = data.tail.root;
        g.save(); g.translate(rx, ry); g.rotate((R.tail.sway ?? 0.14) * Math.sin(Math.PI * 2 * cyc + 1.2) + (R.tail.rot || 0)); g.translate(-rx, -ry);
        g.drawImage(data.tail.c, 0, 0); g.restore();
      }
      g.drawImage(data.body, 0, 0);
      poses.filter((P) => !P.L.far).forEach(drawLeg);
      if (data.head) { // الرأس ممدود لقدام ونازل شوي، ويهتز مع الركض
        const Hd = R.head, [px, py] = data.head.pivot;
        g.save();
        g.translate(px + Hd.dx * W, py + Hd.dy * H + H * 0.012 * Math.sin(ph * 2 + 0.5));
        g.rotate(Hd.rot + 0.035 * Math.sin(ph * 2));
        g.translate(-px, -py); g.drawImage(data.head.c, 0, 0); g.restore();
      }
      g.restore();
    }
    async loadAnimated(src, ext) {
      try {
        const data = await (await fetch(src)).arrayBuffer();
        const dec = new ImageDecoder({ data, type: ext === 'gif' ? 'image/gif' : ext === 'apng' ? 'image/apng' : 'image/webp' });
        await dec.tracks.ready;
        const n = dec.tracks.selectedTrack.frameCount;
        this.gifFrames = [];
        for (let i = 0; i < n; i++) {
          const { image } = await dec.decode({ frameIndex: i });
          const bmp = await createImageBitmap(image); this.gifFrames.push({ bmp, dur: (image.duration || 80000) / 1000 }); image.close();
        }
        this.gifTotal = this.gifFrames.reduce((a, f) => a + f.dur, 0) || 1;
        this.ready = this.gifFrames.length > 0;
      } catch (e) { console.warn('GIF decode failed', e); const img = new Image(); img.onload = () => { this.ready = true; }; img.src = src; this.el = img; this.type = 'sprite'; }
    }
    source(phase) { // يرجع [مصدر الرسم, sx, sy, sw, sh]
      if (this.type === 'video') return [this.el, 0, 0, this.el.videoWidth, this.el.videoHeight];
      if (this.type === 'gif') {
        let t = ((phase * 1000 / 7) % this.gifTotal + this.gifTotal) % this.gifTotal;
        for (const f of this.gifFrames) { if (t < f.dur) return [f.bmp, 0, 0, f.bmp.width, f.bmp.height]; t -= f.dur; }
        const f0 = this.gifFrames[0]; return [f0.bmp, 0, 0, f0.bmp.width, f0.bmp.height];
      }
      const fw = this.el.width / this.frames, fr = Math.floor(phase * this.fps / 7) % this.frames;
      return [this.el, fr * fw, 0, fw, this.el.height];
    }
    // إزالة الشاشة الخضراء/الزرقاء (مرة وحدة لكل إطار لكل الحارات)
    keyFrame(src, sx, sy, sw, sh, w, h) {
      const k = this.keyed; if (k.width !== w || k.height !== h) { k.width = w; k.height = h; }
      const g = k.getContext('2d', { willReadFrequently: true });
      g.clearRect(0, 0, w, h); g.drawImage(src, sx, sy, sw, sh, 0, 0, w, h);
      const id = g.getImageData(0, 0, w, h), d = id.data, blue = this.key === 'blue';
      for (let i = 0; i < d.length; i += 4) {
        const r = d[i], gg = d[i + 1], b = d[i + 2];
        const main = blue ? b : gg, o1 = blue ? r : r, o2 = blue ? gg : b;
        const diff = main - Math.max(o1, o2);
        if (diff > 40) d[i + 3] = 0;
        else if (diff > 12) { d[i + 3] = Math.round(255 * (1 - (diff - 12) / 28)); if (blue) d[i + 2] = Math.max(r, gg); else d[i + 1] = Math.max(r, b); }
      }
      g.putImageData(id, 0, 0);
      return k;
    }
    draw(ctx, x, groundY, height, phase, flag, opt = {}) {
      if (!this.ready) return false;
      const [src, sx, sy, sw, sh] = this.source(phase);
      if (!sw || !sh) return false;
      const h = Math.round(height), w = Math.round((sw / sh) * h);
      let img = src, isx = sx, isy = sy, isw = sw, ish = sh;
      if (this.key !== 'none') {
        const stamp = this.type === 'video' ? this.el.currentTime : `${sx}|${src === this.lastSrc}`;
        if (stamp !== this.keyedAt || this.keyed.width !== w) { this.keyFrame(src, sx, sy, sw, sh, w, h); this.keyedAt = stamp; this.lastSrc = src; }
        img = this.keyed; isx = 0; isy = 0; isw = w; ish = h;
      }
      const photo = this.type === 'sprite' && this.frames === 1;
      const useRig = photo && this.rig && this.el.src && this.el.src.includes(this.rig.file);
      const padX = useRig ? Math.round(w * (this.rig.tail ? 0.7 : 0.2)) : 0, padT = useRig ? Math.round(h * 0.15) : 0;
      const bw = w + padX * 2, bh = h + padT;
      const b = this.buf; if (b.width !== bw || b.height !== bh) { b.width = bw; b.height = bh; }
      const g = b.getContext('2d');
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, bw, bh);
      if (this.mirror) { g.translate(bw, 0); g.scale(-1, 1); }
      const fa = opt.flagAlpha ?? 0.92;
      let pretinted = false;
      if (useRig) { g.translate(padX, padT); this.drawRig(g, w, h, phase, this.tinted(flag, fa)); pretinted = true; }
      else if (photo) {
        // صورة حقيقية ثابتة: نحرّك الأرجل الأمامية والخلفية كالبندول بتقطيع الجزء السفلي
        const W = this.warp, top = Math.round(ish * W.legTop), split = Math.round(isw * W.split);
        const sy2 = h / ish, sx2 = w / isw, amp = w * W.swing;
        g.drawImage(img, isx, isy, isw, top, 0, 0, w, top * sy2);
        const step = Math.max(1, Math.round(ish / 120));
        for (let y = top; y < ish; y += step) {
          const t = (y - top) / (ish - top), k = t * (0.6 + 0.4 * t);
          const dRear = Math.sin(phase + Math.PI) * amp * k, dFront = Math.sin(phase) * amp * k;
          const lift = Math.max(0, Math.cos(phase)) * k * h * 0.035;
          g.drawImage(img, isx, isy + y, split, step, dRear, y * sy2 - lift * 0.3, split * sx2, step * sy2 + 0.6);
          g.drawImage(img, isx + split, isy + y, isw - split, step, split * sx2 + dFront, y * sy2 - lift, (isw - split) * sx2, step * sy2 + 0.6);
        }
      } else g.drawImage(img, isx, isy, isw, ish, 0, 0, w, h);
      g.setTransform(1, 0, 0, 1, 0, 0);
      if (!pretinted && flag && flag.width && fa > 0) {
        try { // تلوين بكسل-بكسل للفيديو/GIF/الصور المرفوعة
          const gd = b.getContext('2d', { willReadFrequently: true }), id = gd.getImageData(0, 0, w, h);
          const fk = w + 'x' + h + (flag._tid = flag._tid || Math.random().toString(36).slice(2)) + (flag.dataset.v || '');
          this._fds = this._fds || new Map();
          if (!this._fds.has(fk)) { this._fds.set(fk, this.flagData(flag, w, h, null, false)); if (this._fds.size > 30) this._fds.delete(this._fds.keys().next().value); }
          MediaAnimal.tintData(id.data, this._fds.get(fk), fa); gd.putImageData(id, 0, 0); pretinted = true;
        } catch (e) { /* مصدر من موقع آخر: نرجع للطريقة البسيطة */ }
      }
      if (!pretinted && flag && flag.width && fa > 0) {
        // تلوين واقعي: لون العلم + إضاءة وتفاصيل فرو النمر الأصلية
        if (!this.mask) this.mask = document.createElement('canvas');
        const m = this.mask; m.width = w; m.height = h; const mg = m.getContext('2d'); mg.drawImage(b, 0, 0);
        g.globalCompositeOperation = 'color'; g.globalAlpha = Math.min(1, fa * 1.3); g.drawImage(flag, 0, 0, w, h);
        g.globalCompositeOperation = 'source-atop'; g.globalAlpha = fa * 0.45; g.drawImage(flag, 0, 0, w, h);
        g.globalCompositeOperation = 'destination-in'; g.globalAlpha = 1; g.drawImage(m, 0, 0);
        g.globalCompositeOperation = 'source-over';
      }
      const rigged = photo && this.rigBuilt;
      const bob = photo && !rigged ? (Math.abs(Math.sin(phase)) * h * 0.035) : 0;
      ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 8;
      ctx.translate(x, groundY - bob); ctx.rotate(photo && !rigged ? Math.sin(phase) * 0.025 : 0);
      ctx.drawImage(b, -bw / 2, -bh); ctx.restore();
      return true;
    }
  }

  return { Tiger, MediaAnimal, BOX };
})();
