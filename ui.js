// =====================================================================
//  Wächter der Leerenfront – Oberfläche & Grafik
// =====================================================================
const $ = id => document.getElementById(id);
const cv = $('cv'), cx = cv.getContext('2d');
let DPR = 1, K = 1, bgDay = null, bgNight = null, lastNight = null;
let tab = 'ausr', bagFilter = 'alle', lastUi = 0, lastPanel = 0, T = 0, pulse = 0;
const fmt = n => { n = Math.floor(n); if (n < 1e4) return '' + n; if (n < 1e6) return (n / 1e3).toFixed(n < 1e5 ? 1 : 0) + 'k'; if (n < 1e9) return (n / 1e6).toFixed(2) + 'M'; return (n / 1e9).toFixed(2) + 'Mrd'; };
const fmtT = s => { s = Math.max(0, Math.ceil(s)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return h ? `${h}:${String(m).padStart(2, '0')}:${String(x).padStart(2, '0')}` : `${m}:${String(x).padStart(2, '0')}`; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ---------- Canvas ----------
function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 2.5);
  const w = $('stage').clientWidth, maxH = window.innerHeight * 0.42;
  let cw = w, ch = cw * FH / FW;
  if (ch > maxH) { ch = maxH; }
  cv.style.height = ch + 'px';
  cv.width = Math.round(cw * DPR); cv.height = Math.round(ch * DPR);
  K = cw / FW;
  bgDay = bgNight = null;
}
function seeded(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function viewH() { return cv.height / DPR / K; }
function makeBg(night) {
  const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height;
  const g = c.getContext('2d'); g.setTransform(DPR * K, 0, 0, DPR * K, 0, 0);
  const VH = viewH(), R = seeded(7);
  const sky = g.createLinearGradient(0, 0, 0, 150);
  if (night) { sky.addColorStop(0, '#04020a'); sky.addColorStop(0.6, '#110724'); sky.addColorStop(1, '#241038'); }
  else { sky.addColorStop(0, '#160c33'); sky.addColorStop(0.55, '#36195a'); sky.addColorStop(1, '#7a3a6e'); }
  g.fillStyle = sky; g.fillRect(0, 0, FW, VH);
  for (let i = 0; i < (night ? 110 : 50); i++) { g.fillStyle = `rgba(230,215,255,${0.2 + R() * 0.6})`; const s = R() * 1.3 + 0.3; g.fillRect(R() * FW, R() * 120, s, s); }
  // Mond / Sonnenbrunnen-Leuchten
  if (night) { g.fillStyle = 'rgba(220,210,255,.85)'; g.beginPath(); g.arc(300, 34, 11, 0, 7); g.fill(); g.fillStyle = '#110724'; g.beginPath(); g.arc(305, 31, 10, 0, 7); g.fill(); }
  const sw = g.createRadialGradient(40, 130, 5, 40, 130, 150);
  sw.addColorStop(0, night ? 'rgba(255,210,120,.28)' : 'rgba(255,215,130,.45)'); sw.addColorStop(1, 'rgba(255,200,100,0)');
  g.fillStyle = sw; g.fillRect(0, 0, FW, VH);
  const vg = g.createRadialGradient(390, 110, 10, 390, 110, 190);
  vg.addColorStop(0, 'rgba(140,50,230,.55)'); vg.addColorStop(1, 'rgba(60,10,110,0)');
  g.fillStyle = vg; g.fillRect(0, 0, FW, VH);
  // ferne Türme (links, Quel'Thalas-Silhouetten)
  const spire = (x, w, h, base) => {
    g.fillStyle = night ? '#0c0618' : '#1a0d2e';
    g.beginPath(); g.moveTo(x - w, base); g.lineTo(x - w * 0.6, base - h * 0.7); g.lineTo(x, base - h); g.lineTo(x + w * 0.6, base - h * 0.7); g.lineTo(x + w, base); g.fill();
    g.fillStyle = 'rgba(255,214,120,.9)'; g.beginPath(); g.arc(x, base - h, 1.4, 0, 7); g.fill();
    for (let i = 0; i < 3; i++) { g.fillStyle = `rgba(255,205,110,${0.4 + R() * 0.4})`; g.fillRect(x - 1, base - h * (0.25 + i * 0.15), 1.5, 2); }
  };
  spire(20, 9, 95, 152); spire(48, 7, 70, 152); spire(72, 10, 110, 152); spire(100, 6, 55, 152); spire(122, 8, 78, 152); spire(150, 5, 40, 152);
  // Leerenland rechts – zerklüftete Felsen
  g.fillStyle = night ? '#08040f' : '#140a22';
  g.beginPath(); g.moveTo(180, 152);
  for (let x = 180; x <= FW; x += 12) g.lineTo(x, 152 - 8 - R() * 30 * ((x - 180) / 220 + 0.3));
  g.lineTo(FW, 152); g.fill();
  // Boden
  const gr = g.createLinearGradient(0, 150, 0, VH);
  gr.addColorStop(0, night ? '#140d20' : '#21162f'); gr.addColorStop(1, '#07050c');
  g.fillStyle = gr; g.fillRect(0, 150, FW, VH - 150);
  g.fillStyle = 'rgba(255,215,140,.05)'; g.fillRect(0, 158, FW, 42);
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(0,0,0,${0.2 + R() * 0.3})`; g.fillRect(R() * FW, 155 + R() * 80, 6 + R() * 18, 1.5); }
  g.strokeStyle = 'rgba(170,90,255,.35)'; g.lineWidth = 0.8;
  for (let i = 0; i < 14; i++) {
    let x = 200 + R() * 200, y = 160 + R() * 70; g.beginPath(); g.moveTo(x, y);
    for (let j = 0; j < 4; j++) { x -= 6 + R() * 12; y += (R() - 0.5) * 8; g.lineTo(x, y); } g.stroke();
  }
  // Lichtbarriere am Helden
  const lb = g.createLinearGradient(0, 0, 70, 0); lb.addColorStop(0, 'rgba(255,220,140,.12)'); lb.addColorStop(1, 'rgba(255,220,140,0)');
  g.fillStyle = lb; g.fillRect(0, 140, 70, VH - 140);
  return c;
}
function drawRift(c, t) {
  c.save(); c.translate(394, 112);
  for (let i = 0; i < 5; i++) {
    c.save(); c.rotate(Math.sin(t * 0.5 + i) * 0.15 + i * 0.05);
    c.strokeStyle = `rgba(${170 + i * 15},${80 + i * 10},255,${0.5 - i * 0.07})`; c.lineWidth = 2.5 - i * 0.35;
    c.beginPath(); c.ellipse(0, 0, 14 + i * 4 + Math.sin(t * 2 + i) * 1.5, 52 + i * 6, 0, 0, 7); c.stroke(); c.restore();
  }
  const cg = c.createRadialGradient(0, 0, 2, 0, 0, 40); cg.addColorStop(0, '#000'); cg.addColorStop(0.7, 'rgba(25,0,50,.95)'); cg.addColorStop(1, 'rgba(80,20,160,0)');
  c.fillStyle = cg; c.beginPath(); c.ellipse(0, 0, 13, 48, 0, 0, 7); c.fill();
  for (let i = 0; i < 8; i++) { const a = t * (0.6 + i * 0.1) + i; c.fillStyle = 'rgba(210,150,255,.7)'; c.fillRect(Math.cos(a) * 16, Math.sin(a * 1.3) * 50, 1.5, 1.5); }
  c.restore();
}

// ---------- Figuren ----------
const SCH_C = { Feuer: '#ff7a3d', Frost: '#7fd4ff', Arkan: '#e48cff', Leere: '#9b5cff' };
function drawHero(c, t) {
  const x = HERO_X, y = HERO_Y, dead = W.dead > 0;
  c.save(); c.translate(x, y);
  c.fillStyle = 'rgba(0,0,0,.5)'; c.beginPath(); c.ellipse(0, 1, 14, 3.5, 0, 0, 7); c.fill();
  if (dead) { c.globalAlpha = 0.5; c.rotate(-1.4); c.translate(-2, 4); }
  const br = Math.sin(t * 2) * 0.6;
  // Umhang
  c.fillStyle = '#1d3a8a'; c.beginPath(); c.moveTo(-5, -31); c.quadraticCurveTo(-15 - br, -14, -13 - br * 2, 0); c.lineTo(-2, 0); c.lineTo(2, -31); c.fill();
  c.strokeStyle = '#e8c873'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(-13 - br * 2, 0); c.lineTo(-2, 0); c.stroke();
  // Beine
  c.fillStyle = '#3a3f55'; c.fillRect(-5, -14, 4, 13); c.fillRect(1, -14, 4, 13);
  c.fillStyle = '#b8954a'; c.fillRect(-6, -3, 5, 3); c.fillRect(1, -3, 6, 3);
  // Rumpf
  c.fillStyle = '#c7cde0'; c.beginPath(); c.moveTo(-7, -32); c.lineTo(7, -32); c.lineTo(6, -14); c.lineTo(-6, -14); c.fill();
  c.fillStyle = '#2a1a55'; c.fillRect(-3, -30, 6, 17);
  c.fillStyle = '#e8c873'; c.beginPath(); c.arc(0, -24, 2, 0, 7); c.fill(); c.fillRect(-7, -16, 14, 2);
  // Schulterplatten
  c.fillStyle = '#e8c873'; c.beginPath(); c.arc(-7, -31, 3.5, 0, 7); c.arc(7, -31, 3.5, 0, 7); c.fill();
  // Kopf
  c.fillStyle = '#c7cde0'; c.beginPath(); c.arc(0, -38, 5.5, 0, 7); c.fill();
  c.fillStyle = '#e8c873'; c.beginPath(); c.moveTo(-5, -41); c.lineTo(0, -48); c.lineTo(5, -41); c.fill();
  c.fillStyle = '#9fe8ff'; c.fillRect(1, -39, 4, 1.5);
  // Schild
  if (S.shield) { c.fillStyle = '#7a6a3a'; c.beginPath(); c.moveTo(-10, -27); c.lineTo(-2, -27); c.lineTo(-2, -18); c.lineTo(-6, -13); c.lineTo(-10, -18); c.fill(); c.fillStyle = '#e8c873'; c.fillRect(-7, -24, 2, 7); }
  // Bogen
  if (S.w.fernkampf) {
    const dr = W.draw > 0;
    c.save(); c.translate(dr ? 9 : -4, dr ? -26 : -26); c.rotate(dr ? 0 : 0.5);
    c.strokeStyle = '#d4b06a'; c.lineWidth = 1.5; c.beginPath(); c.arc(0, 0, 10, -1.2, 1.2); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 0.5; c.beginPath(); c.moveTo(Math.cos(-1.2) * 10, Math.sin(-1.2) * 10); c.lineTo(dr ? -3 : 3.5, 0); c.lineTo(Math.cos(1.2) * 10, Math.sin(1.2) * 10); c.stroke();
    c.restore();
  }
  // Schwert
  const sw = W.swing > 0 ? -1.3 + (1 - W.swing / 0.25) * 2.4 : -0.5;
  c.save(); c.translate(6, -20); c.rotate(sw);
  c.fillStyle = '#e8c873'; c.fillRect(-1, -1, 2, 6); c.fillRect(-3.5, -1.5, 7, 1.6);
  const bl = c.createLinearGradient(0, -24, 0, 0); bl.addColorStop(0, '#f6e9ff'); bl.addColorStop(1, '#a875ff');
  c.fillStyle = bl; c.beginPath(); c.moveTo(-1.3, -1.5); c.lineTo(0, -24); c.lineTo(1.3, -1.5); c.fill();
  c.restore();
  // Magie-Kugel
  if (S.w.magie) {
    const oc = SCH_C[S.w.magie.sch] || '#e48cff', oy = -50 + Math.sin(t * 2.5) * 2, ox = -11;
    const og = c.createRadialGradient(ox, oy, 0, ox, oy, W.cast > 0 ? 11 : 7); og.addColorStop(0, '#fff'); og.addColorStop(0.3, oc); og.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = og; c.beginPath(); c.arc(ox, oy, W.cast > 0 ? 11 : 7, 0, 7); c.fill();
  }
  if (W.absorb > 0) { c.strokeStyle = 'rgba(255,230,140,.7)'; c.lineWidth = 1.5; c.beginPath(); c.arc(0, -22, 24 + Math.sin(t * 5), 0, 7); c.stroke(); c.fillStyle = 'rgba(255,230,140,.08)'; c.fill(); }
  if (W.hurt > 0) { c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(255,40,40,.35)'; c.fillRect(-20, -55, 40, 58); }
  c.restore();
}
function eyes(c, x, y, s, col) { c.fillStyle = col || '#f0abfc'; c.beginPath(); c.arc(x - s, y, s * 0.6, 0, 7); c.arc(x + s, y, s * 0.6, 0, 7); c.fill(); }
function drawEnemy(c, e, t) {
  const { x, y, r } = e, b = Math.sin(e.ph) * 1.2;
  c.save();
  if (e.type !== 'fliegend') { c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.ellipse(x, y + 1, r, r * 0.25, 0, 0, 7); c.fill(); }
  let top = y - r * 2;
  switch (e.type) {
    case 'normal': {
      c.strokeStyle = '#5b21b6'; c.lineWidth = 1.4;
      for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(x + i * 4, y - 5); c.quadraticCurveTo(x + i * 6 + Math.sin(e.ph + i) * 3, y - 2, x + i * 7, y); c.stroke(); }
      c.fillStyle = '#2a0f4a'; c.beginPath(); c.ellipse(x, y - r * 0.9 + b, r, r * 0.8, 0, 0, 7); c.fill();
      c.fillStyle = 'rgba(192,132,252,.25)'; c.beginPath(); c.ellipse(x - 2, y - r * 1.1 + b, r * 0.5, r * 0.3, 0, 0, 7); c.fill();
      eyes(c, x - 3, y - r + b, 1.8); top = y - r * 1.8; break;
    }
    case 'schwer': {
      c.fillStyle = '#1e0c38'; c.beginPath(); c.moveTo(x - r, y); c.lineTo(x - r * 1.1, y - r * 1.4); c.lineTo(x - r * 0.5, y - r * 2 + b); c.lineTo(x + r * 0.6, y - r * 1.9 + b); c.lineTo(x + r, y - r * 0.9); c.lineTo(x + r * 0.7, y); c.fill();
      c.strokeStyle = '#a855f7'; c.lineWidth = 1; c.beginPath(); c.moveTo(x - r * 0.4, y - r * 1.6); c.lineTo(x, y - r); c.lineTo(x - r * 0.3, y - r * 0.4); c.stroke();
      c.fillStyle = '#2b1150'; c.fillRect(x - r * 1.35, y - r * 1.3 + b, r * 0.45, r * 1.1);
      eyes(c, x - r * 0.45, y - r * 1.55 + b, 2, '#ff9cf0'); top = y - r * 2.1; break;
    }
    case 'fliegend': {
      const f = Math.sin(e.ph * 3) * 0.6;
      c.fillStyle = '#3b1670';
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + r * 1.6, y - r * (0.6 + f)); c.lineTo(x + r * 0.8, y + r * 0.2); c.fill();
      c.beginPath(); c.moveTo(x, y); c.lineTo(x - r * 0.4, y - r * (1.4 + f)); c.lineTo(x + r * 0.5, y - r * 0.1); c.fill();
      c.fillStyle = '#20093f'; c.beginPath(); c.ellipse(x, y, r * 0.7, r * 0.5, 0, 0, 7); c.fill();
      eyes(c, x - 3, y - 1, 1.4); top = y - r * 1.4; break;
    }
    case 'champion': case 'held': {
      const h = r * 2.6, gold = e.type === 'champion';
      const au = c.createRadialGradient(x, y - h / 2, 2, x, y - h / 2, h * 0.8); au.addColorStop(0, gold ? 'rgba(255,200,90,.25)' : 'rgba(170,80,255,.3)'); au.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = au; c.beginPath(); c.arc(x, y - h / 2, h * 0.8, 0, 7); c.fill();
      c.fillStyle = e.type === 'held' ? '#3a1a5e' : '#28103f';
      c.beginPath(); c.moveTo(x - r * 0.5, y); c.lineTo(x - r * 0.75, y - h * 0.65); c.lineTo(x + r * 0.75, y - h * 0.65); c.lineTo(x + r * 0.5, y); c.fill();
      c.fillStyle = e.type === 'held' ? '#5a2a8a' : '#3b1670'; c.beginPath(); c.arc(x, y - h * 0.76 + b, r * 0.35, 0, 7); c.fill();
      if (gold) { c.fillStyle = '#e8c873'; c.beginPath(); c.moveTo(x - r * 0.3, y - h * 0.85); c.lineTo(x - r * 0.55, y - h * 1.02); c.lineTo(x - r * 0.12, y - h * 0.9); c.moveTo(x + r * 0.3, y - h * 0.85); c.lineTo(x + r * 0.55, y - h * 1.02); c.lineTo(x + r * 0.12, y - h * 0.9); c.fill(); }
      c.strokeStyle = gold ? '#e8c873' : '#c06bff'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - r * 0.7, y - h * 0.45); c.lineTo(x - r * 1.6, y - h * 0.85 + Math.sin(e.ph) * 3); c.stroke();
      eyes(c, x - 2, y - h * 0.77 + b, 1.5, gold ? '#ffe08a' : '#ff9cf0'); top = y - h * 1.05; break;
    }
    case 'boss': {
      const h = r * 3;
      const au = c.createRadialGradient(x, y - h / 2, 4, x, y - h / 2, h); au.addColorStop(0, 'rgba(170,60,255,.35)'); au.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = au; c.beginPath(); c.arc(x, y - h / 2, h, 0, 7); c.fill();
      c.fillStyle = '#16072b'; c.beginPath(); c.moveTo(x - r * 1.2, y); c.quadraticCurveTo(x - r * 0.4, y - h * 0.5, x - r * 0.7, y - h * 0.72); c.lineTo(x + r * 0.7, y - h * 0.72); c.quadraticCurveTo(x + r * 0.4, y - h * 0.5, x + r * 1.1, y); c.fill();
      c.fillStyle = '#2b0d4f'; c.beginPath(); c.arc(x, y - h * 0.8 + b, r * 0.4, 0, 7); c.fill();
      c.fillStyle = '#c06bff';
      for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(x + i * r * 0.18 - 2, y - h * 0.9); c.lineTo(x + i * r * 0.22, y - h * (1.05 + Math.abs(i) * -0.03)); c.lineTo(x + i * r * 0.18 + 2, y - h * 0.9); c.fill(); }
      c.strokeStyle = '#a855f7'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - r * 0.6, y - h * 0.55); c.lineTo(x - r * 1.8, y - h * 0.3 + Math.sin(e.ph) * 4); c.stroke();
      eyes(c, x - 3, y - h * 0.81 + b, 2.2, '#ff7cf5'); top = y - h * 1.08; break;
    }
    case 'urtum': {
      const h = r * 2.6;
      c.strokeStyle = '#3d1470'; c.lineWidth = 4;
      for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(x + (i - 2.5) * r * 0.3, y - h * 0.4); c.bezierCurveTo(x + (i - 2.5) * r * 0.6, y - h * 0.9, x + (i - 2.5) * r * 0.9 + Math.sin(e.ph + i) * 8, y - h * 1.1, x + (i - 2.5) * r * 0.7 + Math.sin(e.ph * 0.7 + i) * 10, y - h * 1.3); c.stroke(); }
      c.fillStyle = '#12052a'; c.beginPath(); c.ellipse(x, y - h * 0.4, r * 1.1, h * 0.45, 0, 0, 7); c.fill();
      for (let i = 0; i < 7; i++) { const ex = x + Math.cos(i * 2.1) * r * 0.6, ey = y - h * 0.45 + Math.sin(i * 1.7) * h * 0.25; c.fillStyle = '#2ee6d6'; c.beginPath(); c.arc(ex, ey, 2 + (i % 3), 0, 7); c.fill(); c.fillStyle = '#000'; c.beginPath(); c.arc(ex, ey, 0.8, 0, 7); c.fill(); }
      top = y - h * 1.3; break;
    }
    case 'titan': {
      const h = 165, p = 0.6 + Math.sin(t * 3) * 0.4;
      c.fillStyle = '#0d0420';
      c.beginPath(); c.moveTo(x - r * 0.7, y); c.lineTo(x - r * 0.9, y - h * 0.55); c.lineTo(x - r * 1.3, y - h * 0.75); c.lineTo(x - r * 0.5, y - h * 0.82); c.lineTo(x + r * 0.5, y - h * 0.82); c.lineTo(x + r * 1.3, y - h * 0.75); c.lineTo(x + r * 0.9, y - h * 0.55); c.lineTo(x + r * 0.7, y); c.fill();
      c.beginPath(); c.arc(x, y - h * 0.88, r * 0.35, 0, 7); c.fill();
      c.fillStyle = '#0d0420'; c.fillRect(x - r * 1.45, y - h * 0.74, r * 0.35, h * 0.55);
      const cg = c.createRadialGradient(x, y - h * 0.62, 1, x, y - h * 0.62, r * 0.6); cg.addColorStop(0, '#fff'); cg.addColorStop(0.25, `rgba(200,120,255,${p})`); cg.addColorStop(1, 'rgba(100,0,200,0)');
      c.fillStyle = cg; c.beginPath(); c.arc(x, y - h * 0.62, r * 0.6, 0, 7); c.fill();
      c.strokeStyle = 'rgba(192,107,255,.6)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x - r * 0.4, y - h * 0.3); c.lineTo(x, y - h * 0.62); c.lineTo(x + r * 0.3, y - h * 0.2); c.stroke();
      eyes(c, x - 4, y - h * 0.89, 2.5, '#ff5cf0'); top = y - h; break;
    }
  }
  if (e.hit > 0) { c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,255,255,.25)'; c.beginPath(); c.arc(x, (y + top) / 2, Math.max(r, (y - top) / 2), 0, 7); c.fill(); c.globalCompositeOperation = 'source-over'; }
  if (e.slow > 0) { c.strokeStyle = 'rgba(127,212,255,.7)'; c.lineWidth = 1; c.beginPath(); c.arc(x, y - r, r * 0.9, 0, 7); c.stroke(); }
  if (e.burn > 0) { c.fillStyle = 'rgba(255,120,50,.7)'; for (let i = 0; i < 3; i++) c.fillRect(x - r / 2 + i * r / 2, y - r * 1.6 - Math.abs(Math.sin(e.ph * 2 + i)) * 4, 1.5, 3); }
  // LP-Balken
  if (!['boss', 'urtum', 'titan'].includes(e.type)) {
    const bw = Math.max(14, r * 2), bx = x - bw / 2, by = top - 5;
    c.fillStyle = 'rgba(0,0,0,.7)'; c.fillRect(bx - 0.5, by - 0.5, bw + 1, 3);
    c.fillStyle = e.type === 'champion' ? '#ffb84d' : e.type === 'held' ? '#d58bff' : '#e04848'; c.fillRect(bx, by, bw * Math.max(0, e.hp / e.max), 2);
  }
  c.restore();
}
function drawProj(c, p) {
  if (p.k === 'pfeil') {
    const a = Math.atan2(p.ty - p.y, p.tx - p.x);
    c.save(); c.translate(p.x, p.y); c.rotate(a);
    c.strokeStyle = p.wt === 'gewehr' ? '#ffe9a8' : '#e8d3a0'; c.lineWidth = p.wt === 'gewehr' ? 1.6 : 1.1;
    c.beginPath(); c.moveTo(-9, 0); c.lineTo(0, 0); c.stroke();
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(2, 0); c.lineTo(-1.5, -1.5); c.lineTo(-1.5, 1.5); c.fill();
    if (p.wt !== 'gewehr') { c.fillStyle = '#c06bff'; c.fillRect(-10, -1, 2, 2); }
    c.restore();
  } else {
    const col = SCH_C[p.sch] || '#e48cff', g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, 7);
    g.addColorStop(0, '#fff'); g.addColorStop(0.35, col); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g; c.beginPath(); c.arc(p.x, p.y, 7, 0, 7); c.fill();
  }
}
function drawFx(c, f) {
  const k = f.t / (f.dur || 0.5), a = 1 - k;
  c.save();
  switch (f.k) {
    case 'burst': c.fillStyle = f.c; c.globalAlpha = a * 0.7; c.beginPath(); c.arc(f.x, f.y, f.r * (0.4 + k), 0, 7); c.fill(); break;
    case 'ring': c.strokeStyle = f.c; c.globalAlpha = a; c.lineWidth = 2; c.beginPath(); c.arc(f.x, f.y, f.r * (0.3 + k * 0.7), 0, 7); c.stroke(); break;
    case 'death': c.globalAlpha = a; c.fillStyle = f.c; for (let i = 0; i < 8; i++) { const an = i * 0.785; c.fillRect(f.x + Math.cos(an) * f.r * k * 1.5, f.y - f.r + Math.sin(an) * f.r * k * 1.5, 2, 2); } break;
    case 'crit': c.globalAlpha = a; c.fillStyle = '#ffe08a'; c.font = 'bold 9px Georgia'; c.textAlign = 'center'; c.fillText('✦', f.x, f.y - k * 6); break;
    case 'arc': c.globalAlpha = a; c.strokeStyle = f.c; c.lineWidth = 4 * a + 1; c.beginPath(); c.arc(f.x, f.y, 26, -1.2, 1.2); c.stroke(); break;
    case 'riss': { c.globalAlpha = a; const g = c.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r); g.addColorStop(0, 'rgba(0,0,0,.9)'); g.addColorStop(0.5, 'rgba(120,40,220,.6)'); g.addColorStop(1, 'rgba(120,40,220,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(f.x, f.y, f.r, f.r * 0.6, 0, 0, 7); c.fill(); break; }
    case 'text': c.globalAlpha = a; c.fillStyle = f.c; c.font = '8px Georgia'; c.textAlign = 'center'; c.fillText(f.t, f.x, f.y - k * 10); break;
  }
  c.restore();
}
function render() {
  const night = isNight();
  if (!bgDay || night !== lastNight) { bgDay = makeBg(night); lastNight = night; }
  const c = cx, VH = viewH();
  c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(bgDay, 0, 0);
  c.setTransform(DPR * K, 0, 0, DPR * K, 0, 0);
  drawRift(c, T);
  const list = W.en.slice().sort((a, b) => a.y - b.y);
  for (const e of list) if (e.type === 'titan') drawEnemy(c, e, T);
  drawHero(c, T);
  for (const e of list) if (e.type !== 'titan') drawEnemy(c, e, T);
  for (const p of W.pr) drawProj(c, p);
  for (const f of W.fx) drawFx(c, f);
  if (night) { c.fillStyle = 'rgba(0,0,25,.18)'; c.fillRect(0, 0, FW, VH); }
  // Boss-Leisten
  let by = 6;
  for (const e of W.en) if (['boss', 'urtum', 'titan'].includes(e.type)) {
    const bw = 220, bx = (FW - bw) / 2;
    c.fillStyle = 'rgba(0,0,0,.65)'; c.fillRect(bx - 2, by - 2, bw + 4, 15);
    c.strokeStyle = '#a8843a'; c.lineWidth = 0.7; c.strokeRect(bx - 2, by - 2, bw + 4, 15);
    c.fillStyle = e.type === 'titan' ? '#8b2bd6' : e.type === 'urtum' ? '#1aa89c' : '#b02a6a'; c.fillRect(bx, by, bw * Math.max(0, e.hp / e.max), 11);
    c.fillStyle = '#fff'; c.font = '7.5px Georgia'; c.textAlign = 'center';
    c.fillText(`${e.n}  ${Math.max(0, Math.round(e.hp / e.max * 100))} %${e.type === 'titan' ? '  ⏳ ' + Math.ceil(e.life) + ' s' : ''}`, FW / 2, by + 8.5);
    by += 17;
  }
  if (W.banner) {
    const b = W.banner, a = Math.min(1, b.life / 0.5, (2.6 - b.life) / 0.3 + 0.01);
    c.globalAlpha = Math.max(0, a); c.textAlign = 'center';
    c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(0, VH * 0.36, FW, b.s ? 36 : 24);
    c.fillStyle = '#e8c873'; c.font = '15px Georgia'; c.fillText(b.t, FW / 2, VH * 0.36 + 17);
    if (b.s) { c.fillStyle = '#d9c2ff'; c.font = '9px Georgia'; c.fillText(b.s, FW / 2, VH * 0.36 + 30); }
    c.globalAlpha = 1;
  }
  if (W.dead > 0) { c.fillStyle = 'rgba(40,0,10,.35)'; c.fillRect(0, 0, FW, VH); c.fillStyle = '#ff9b9b'; c.font = '11px Georgia'; c.textAlign = 'center'; c.fillText(`Wiederbelebung in ${Math.ceil(W.dead)} …`, FW / 2, VH * 0.28); }
}

// ---------- Kopf, Leisten, Fähigkeiten ----------
function uiRefreshTop() {
  $('wNum').textContent = G.wave;
  $('wTime').textContent = fmtT(cfg('wellenDauer') - G.waveTime);
  $('dn').textContent = isNight() ? '🌙' : '☀';
  const bw = isBossWave(G.wave);
  let info = bw ? (W.bossKilled ? '✔ Boss besiegt' : `⚠ ${bossTypeOf(G.wave) === 'urtum' ? 'Urtum' : 'Boss'} besiegen, um weiterzukommen`) : (isNight() ? 'Nacht: weniger Gegner' : 'Halte die Front');
  if (G.research.act.length) { const a = G.research.act.reduce((x, y) => x.end < y.end ? x : y), r = RESEARCH.find(x => x.id === a.id); info += `  ·  🔬 ${G.research.act.length > 1 ? G.research.act.length + '× · ' : ''}${r.n} ${fmtT((a.end - Date.now()) / 1000)}`; }
  $('wInfo').textContent = info;
  $('resBar').innerHTML = MAIN_RES.map(k => `<span style="color:${RES[k].c}">${RES[k].ic} <b>${fmt(G.res[k])}</b></span>`).join('');
  $('bAuto').classList.toggle('on', G.auto);
  $('bNext').disabled = G.wave >= G.cleared + 1; $('bPrev').disabled = G.wave <= 1;
  const hp = Math.max(0, W.hp);
  $('hpFill').style.width = (hp / S.maxHp * 100) + '%';
  $('abFill').style.width = Math.min(100, W.absorb / S.maxHp * 100) + '%';
  $('hpTxt').textContent = `${fmt(hp)} / ${fmt(S.maxHp)} LP${W.absorb > 0 ? '  (+' + fmt(W.absorb) + ' Schild)' : ''}`;
  const need = heroNeed(G.hero.lvl);
  $('xpFill').style.width = (G.hero.xp / need * 100) + '%';
  $('xpTxt').textContent = `Stufe ${G.hero.lvl} · ${fmt(G.hero.xp)} / ${fmt(need)} EP`;
  for (const a of ABIL) {
    const el = $('ab_' + a.id); if (!el) continue;
    const p = W.cd[a.id] / a.cd * 100;
    el.querySelector('.cd').style.setProperty('--p', p);
    el.querySelector('.cdt').textContent = W.cd[a.id] > 0 ? Math.ceil(W.cd[a.id]) : '';
    el.classList.toggle('na', a.k !== 'def' && !S.w[a.k]);
  }
  $('ab_auto').classList.toggle('on', G.opt.autoAbil);
  const ups = G.bag.filter(isUpgradeCached).length, bd = document.querySelector('.tab[data-t=tasche] .bd');
  if (bd) { bd.textContent = ups; bd.style.display = ups ? '' : 'none'; }
}
let upCache = new Map(), upVer = -1, eqVer = 0;
function isUpgradeCached(it) { if (upVer !== eqVer) { upCache.clear(); upVer = eqVer; } if (!upCache.has(it.id)) upCache.set(it.id, isUpgrade(it)); return upCache.get(it.id); }
function buildStatic() {
  $('abil').innerHTML = ABIL.map(a => `<div class="ab" id="ab_${a.id}" data-ab="${a.id}"><span class="ic">${a.ic}</span><span class="nm">${a.n}</span><div class="cd"></div><span class="cdt"></span></div>`).join('') +
    `<div class="ab auto" id="ab_auto" data-ab="auto">AUTO<br>Fähigk.</div>`;
  $('abil').onclick = e => {
    const b = e.target.closest('[data-ab]'); if (!b) return;
    if (b.dataset.ab === 'auto') { G.opt.autoAbil = !G.opt.autoAbil; uiToast(G.opt.autoAbil ? 'Fähigkeiten automatisch' : 'Fähigkeiten manuell'); }
    else if (!tryAbility(b.dataset.ab, true)) { const a = ABIL.find(x => x.id === b.dataset.ab); if (W.cd[a.id] > 0) uiToast(`${a.n} lädt noch`); else uiToast('Kein Ziel in Reichweite'); }
  };
  const tabs = [['ausr', 'Ausrüstung', '🛡'], ['tasche', 'Taschen', '🎒'], ['dorf', 'Dorf', '🏘'], ['handel', 'Händler', '🐴'], ['werte', 'Werte', '📜'], ['fert', 'Fertigkeiten', '⚔'], ['forsch', 'Forschung', '🔬'], ['chronik', 'Chronik', '📖'], ['verw', 'Verwaltung', '⚙']];
  $('tabs').innerHTML = tabs.map(t => `<button class="tab${t[0] === tab ? ' act' : ''}" data-t="${t[0]}"><span class="ti">${t[2]}</span>${t[1]}${t[0] === 'tasche' ? '<span class="bd" style="display:none"></span>' : ''}</button>`).join('');
  $('tabs').onclick = e => { const b = e.target.closest('[data-t]'); if (!b) return; tab = b.dataset.t; document.querySelectorAll('.tab').forEach(x => x.classList.toggle('act', x === b)); renderPanel(true); $('panel').scrollTop = 0; };
  $('bAuto').onclick = () => { G.auto = !G.auto; uiToast(G.auto ? 'Auto-Fortschritt an' : 'Auto-Fortschritt aus – Welle wird wiederholt'); uiRefreshTop(); };
  $('bPrev').onclick = () => { changeWave(G.wave - 1); uiRefreshTop(); };
  $('bNext').onclick = () => { changeWave(G.wave + 1); uiRefreshTop(); };
  $('panel').onclick = panelClick;
  $('modal').onclick = e => { if (e.target.id === 'modal') closeModal(); else modalClick(e); };
}
function uiToast(t) { const d = document.createElement('div'); d.innerHTML = t; $('toast').appendChild(d); setTimeout(() => d.remove(), 2700); }
function uiPulse() { pulse++; }

// ---------- Tooltip ----------
function rarC(r) { return RAR[r].c; }
function typLine(it) {
  if (it.at) return `${TYP[it.typ].n}</span><span>${ARMOR_T[it.at].n}`;
  if (it.wt) return `${TYP[it.typ].n}</span><span>${WAFFE[it.wt].n}`;
  return `${TYP[it.typ].n}</span><span>`;
}
function tooltip(it) {
  let h = `<div class="tt" style="border-color:${rarC(it.r)}"><div class="ttn" style="color:${rarC(it.r)}">${esc(it.name)}</div>`;
  h += `<div class="mut" style="font-size:12px;color:${rarC(it.r)}">${RAR[it.r].n}</div><div class="tts">Gegenstandsstufe ${it.ilvl}</div>`;
  h += `<div class="ttl"><span>${typLine(it)}</span></div>`;
  if (it.min) {
    const dps = (it.min + it.max) / 2 * it.spd;
    h += `<div class="ttl"><span>${it.min} – ${it.max} Schaden</span><span>Tempo ${deD((1 / it.spd).toFixed(2))}</span></div><div class="mut" style="font-size:12px">(${deD(dps.toFixed(1))} Schaden pro Sekunde)</div>`;
    if (it.typ === 'nebenhand') h += `<div class="mut" style="font-size:11px">Verstärkt jeden Nahkampftreffer um 35 % des Durchschnittsschadens</div>`;
  }
  h += '<div class="st">';
  const pri = ['armor', 'str', 'agi', 'int', 'sta'];
  for (const k of pri) if (it.stats[k]) h += `<div>${k === 'armor' ? Math.round(it.stats[k]) + ' Rüstung' : fmtStat(k, it.stats[k])}</div>`;
  for (const k in it.stats) if (!pri.includes(k)) h += `<div class="sec">${fmtStat(k, it.stats[k])}</div>`;
  h += '</div>';
  if (it.hasMeta) {
    const g = it.metaS;
    h += `<div class="sock" data-a="sock" data-i="${it.id}" data-x="meta"><span class="gem meta ${g ? '' : 'empty'}" style="background:${g ? META[g.meta].c : ''};color:${g ? META[g.meta].c : ''}"></span>${g ? `<span style="color:${META[g.meta].c}">${gemName(g)}</span>` : '<span class="mut">Meta-Sockel</span>'}</div>`;
    if (g) { const ms = it === G.equip.kopf ? metaState() : null; h += `<div style="font-size:11px;margin-left:20px" class="${ms && ms.ok ? 'grn' : 'mut'}">${META[g.meta].t} – benötigt ${Object.entries(META[g.meta].req).map(([c, n]) => `${n}× ${GEM_FARBE[c].n}`).join(', ')}</div>`; }
  }
  it.sockets.forEach((g, i) => {
    h += `<div class="sock" data-a="sock" data-i="${it.id}" data-x="${i}"><span class="gem ${g ? '' : 'empty'}" style="background:${g ? GEM_FARBE[g.c].c : ''};color:${g ? GEM_FARBE[g.c].c : ''}"></span>${g ? `<span style="color:${GEM_FARBE[g.c].c}">${gemText(g)}</span>` : '<span class="mut">Leerer Sockel</span>'}</div>`;
  });
  if (it.ench) h += `<div class="grn" style="font-size:13px;margin-top:3px">Verzaubert (${ENCH_FAM[it.ench.fam].n}): ${fmtStat(it.ench.stat, it.ench.val)}</div>`;
  if (it.plaetze) h += `<div class="mut" style="font-size:12px">Platz für ${it.plaetze} Tränke/Speisen (ab Version 1.1)</div>`;
  if (it.set) {
    const s = SETS[it.set], have = countInfo().sets[it.set] || 0;
    h += `<div class="setb">${s.n} (${have}/8)`;
    for (const b of s.b) h += `<div class="${have >= b[0] ? 'on' : 'off'}">(${b[0]}) Set: ${b[2]}</div>`;
    h += '</div>';
  }
  const sv = salvageValue(it);
  h += `<div class="mut" style="font-size:11px;margin-top:6px">Zerlegen: ${Object.entries(sv).map(([k, v]) => `${RES[k].ic} ${v}`).join('  ')}</div></div>`;
  return h;
}
function compareHtml(it) {
  const sl = compareSlot(it), eq = G.equip[sl];
  const keys = new Set([...Object.keys(it.stats), ...(eq ? Object.keys(eq.stats) : [])]);
  let h = `<div class="cmp"><b class="mut">Vergleich mit ${eq ? `<span style="color:${rarC(eq.r)}">${esc(eq.name)}</span>` : 'leerem Platz'} (${SLOTS.find(s => s.id === sl).n}):</b><br>`;
  if (it.min || (eq && eq.min)) { const a = it.min ? (it.min + it.max) / 2 * it.spd : 0, b = eq && eq.min ? (eq.min + eq.max) / 2 * eq.spd : 0, d = a - b; h += `<span class="${d >= 0 ? 'grn' : 'redt'}">${d >= 0 ? '▲' : '▼'} ${deD(Math.abs(d).toFixed(1))} Schaden/s</span><br>`; }
  for (const k of keys) {
    const d = (it.stats[k] || 0) - (eq ? eq.stats[k] || 0 : 0); if (Math.abs(d) < 0.05) continue;
    h += `<span class="${d > 0 ? 'grn' : 'redt'}">${d > 0 ? '▲' : '▼'} ${STAT[k].pct ? deD(r1(Math.abs(d))) + ' %' : Math.round(Math.abs(d))} ${STAT[k].n}</span><br>`;
  }
  const ds = it.sockets.length - (eq ? eq.sockets.length : 0); if (ds) h += `<span class="${ds > 0 ? 'grn' : 'redt'}">${ds > 0 ? '▲' : '▼'} ${Math.abs(ds)} Sockel</span><br>`;
  return h + '</div>';
}

// ---------- Modal ----------
let modalItem = null;
function openModal(html) { $('mbox').innerHTML = `<button class="gb sm mclose" data-a="close">✕</button>` + html; $('modal').classList.remove('hidden'); }
function closeModal() { $('modal').classList.add('hidden'); modalItem = null; }
function showItem(id) {
  const f = findItem(id); if (!f) { closeModal(); return; }
  modalItem = id; const it = f.it;
  let h = tooltip(it);
  if (f.where === 'bag') h += compareHtml(it);
  h += '<div class="acts">';
  if (f.where === 'bag') {
    const sl = slotsFor(it.typ);
    if (sl.length === 1) h += `<button class="gb on" data-a="eq" data-i="${id}" data-s="${sl[0]}">Anlegen</button>`;
    else for (const s of sl) h += `<button class="gb${s === compareSlot(it) ? ' on' : ''}" data-a="eq" data-i="${id}" data-s="${s}">→ ${SLOTS.find(x => x.id === s).n}</button>`;
    h += `<button class="gb red" data-a="salv" data-i="${id}">Zerlegen</button><button class="gb" data-a="lock" data-i="${id}">${it.lock ? '🔓 Entsperren' : '🔒 Sperren'}</button>`;
  } else h += `<button class="gb" data-a="uneq" data-s="${f.where}">Ablegen</button>`;
  const eg = enchantable(it);
  if (eg && G.enchants.some(e => e.grp === eg)) h += `<button class="gb" data-a="enchlist" data-i="${id}">✨ Verzaubern</button>`;
  const rq = rerollQueued(id), rs = rerollStats(it);
  if (rs.length) h += `<button class="gb" data-a="rrlist" data-i="${id}">${rq ? '⏳ Umschmieden: ' + STAT[rq.stat].n : '⚒ Umschmieden'}</button>`;
  if (canSockel(it)) h += `<button class="gb" data-a="sockq" data-i="${id}">${G.dorf.sockQ.includes(id) ? '⏳ Sockel-Auftrag zurückziehen' : '🔨 Sockel schlagen lassen'}</button>`;
  h += '</div>';
  h += `<div class="mut" style="font-size:11px;margin-top:6px">Vom Schmied geschlagene Sockel: ${it.addSock || 0} / ${cfg('sockelMax')[it.r]}${G.dorf.sockQ.includes(id) ? ' · steht in der Warteschlange der Schmiede' : ''}</div>`;
  if (it.sockets.length || it.hasMeta) h += '<div class="mut" style="font-size:11px;margin-top:6px">Tippe auf einen Sockel, um einen Edelstein einzusetzen oder zu entfernen (der Stein bleibt erhalten).</div>';
  openModal(h);
}
function showGemPicker(itemId, idx) {
  const f = findItem(itemId); if (!f) return;
  const cur = idx === 'meta' ? f.it.metaS : f.it.sockets[+idx];
  const gems = G.gems.filter(g => idx === 'meta' ? g.meta : !g.meta).sort((a, b) => b.t - a.t);
  let h = `<h3>${idx === 'meta' ? 'Meta-Edelstein wählen' : 'Edelstein wählen'}</h3>`;
  if (cur) h += `<button class="gb red" data-a="unsock" data-i="${itemId}" data-x="${idx}">Aktuellen Stein entfernen</button><br><br>`;
  if (!gems.length) h += '<div class="mut">Keine passenden Edelsteine. Champions, Helden, Bosse, Urtümer und Titanen lassen sie fallen.</div>';
  for (const g of gems) {
    const c = g.meta ? META[g.meta].c : GEM_FARBE[g.c].c;
    h += `<div class="itm" data-a="dosock" data-i="${itemId}" data-x="${idx}" data-g="${g.id}"><span class="gem ${g.meta ? 'meta' : ''}" style="background:${c};color:${c}"></span><span class="in" style="color:${c}">${gemName(g)}</span><span class="il">${gemText(g)}</span></div>`;
  }
  h += `<br><button class="gb" data-a="back" data-i="${itemId}">Zurück</button>`;
  openModal(h);
}
function showEnchPicker(itemId) {
  const f = findItem(itemId); const eg = enchantable(f.it);
  let h = `<h3>Verzauberung wählen</h3>`;
  if (f.it.ench) h += '<div class="mut" style="font-size:12px;margin-bottom:6px">Die bisherige Verzauberung wird ersetzt und geht verloren.</div>';
  for (const e of G.enchants.filter(x => x.grp === eg).sort((a, b) => b.t - a.t)) h += `<div class="itm" data-a="doench" data-i="${itemId}" data-e="${e.id}"><span class="gem" style="background:${ENCH_FAM[e.fam].c};color:${ENCH_FAM[e.fam].c}"></span><span class="in" style="color:${ENCH_FAM[e.fam].c}">${ENCH_FAM[e.fam].n} · ${GEM_TIER[e.t]}</span><span class="il">${fmtStat(e.stat, e.val)}</span></div>`;
  h += `<br><button class="gb" data-a="back" data-i="${itemId}">Zurück</button>`;
  openModal(h);
}
function showSlotPicker(slotId) {
  const sl = SLOTS.find(s => s.id === slotId), items = G.bag.filter(i => i.typ === sl.t).sort((a, b) => itemScore(b) - itemScore(a));
  let h = `<h3>${sl.n} – Gegenstand wählen</h3>`;
  if (!items.length) h += '<div class="mut">Keine passenden Gegenstände in den Taschen.</div>';
  for (const it of items) h += itemRow(it, 'show');
  openModal(h);
}
function modalClick(e) {
  const b = e.target.closest('[data-a]'); if (!b) return;
  const a = b.dataset.a, id = +b.dataset.i;
  if (a === 'close') closeModal();
  else if (a === 'eq') { equipItem(id, b.dataset.s); eqVer++; closeModal(); renderPanel(true); }
  else if (a === 'uneq') { unequip(b.dataset.s); eqVer++; closeModal(); renderPanel(true); }
  else if (a === 'salv') { const f = findItem(id); if (f && f.it.lock) { uiToast('Gegenstand ist gesperrt'); return; } const i = G.bag.findIndex(x => x.id === id); if (i >= 0) { const v = salvage(G.bag.splice(i, 1)[0]); uiToast('Zerlegt: ' + Object.entries(v).map(([k, n]) => `${RES[k].ic}${n}`).join(' ')); } closeModal(); renderPanel(true); }
  else if (a === 'lock') { const f = findItem(id); f.it.lock = !f.it.lock; showItem(id); renderPanel(true); }
  else if (a === 'sock') showGemPicker(id, b.dataset.x);
  else if (a === 'dosock') { socketGem(id, b.dataset.x === 'meta' ? 'meta' : +b.dataset.x, +b.dataset.g); eqVer++; showItem(id); renderPanel(true); }
  else if (a === 'unsock') { unsocket(id, b.dataset.x === 'meta' ? 'meta' : +b.dataset.x); eqVer++; showItem(id); renderPanel(true); }
  else if (a === 'enchlist') showEnchPicker(id);
  else if (a === 'doench') { applyEnch(id, +b.dataset.e); eqVer++; showItem(id); renderPanel(true); }
  else if (a === 'sockq') { toggleSockQ(id); showItem(id); uiToast(G.dorf.sockQ.includes(id) ? 'An die Schmiede übergeben' : 'Auftrag zurückgezogen'); }
  else if (a === 'dohire') { const nb = anwerben(b.dataset.b); closeModal(); if (nb) uiToast(`${nb.n} zieht ins Dorf`); renderPanel(true); }
  else if (a === 'rrlist') {
    const f = findItem(id), it = f.it, rq = rerollQueued(id), n = it.reroll || 0, fk = Math.pow(1.5, n) * (1 + it.r);
    let h = `<h3>Umschmieden</h3><div class="mut" style="font-size:12px;margin-bottom:6px">Wähle einen grünen Zusatzwert. Der Schmied würfelt ihn neu (Art und Wert). Kosten: ${costHtml({ essenz: Math.round(10 * fk), arkan: Math.round(20 * fk) })} · bisher ${n}× umgeschmiedet</div>`;
    for (const k of rerollStats(it)) h += `<div class="itm" data-a="rrq" data-i="${id}" data-k="${k}"><span class="in grn">${fmtStat(k, it.stats[k])}</span>${rq && rq.stat === k ? '<span class="il">⏳ eingereiht</span>' : ''}</div>`;
    if (rq) h += `<button class="gb red" data-a="rrq" data-i="${id}" data-k="">Auftrag zurückziehen</button> `;
    h += `<button class="gb" data-a="back" data-i="${id}">Zurück</button>`;
    openModal(h);
  }
  else if (a === 'rrq') { queueReroll(id, b.dataset.k); uiToast(b.dataset.k ? 'An die Schmiede übergeben' : 'Auftrag zurückgezogen'); showItem(id); renderPanel(true); }
  else if (a === 'back') showItem(id);
  else if (a === 'show') showItem(id);
}

// ---------- Panels ----------
function itemRow(it, act) {
  const up = isUpgradeCached(it);
  return `<div class="itm" data-a="${act || 'show'}" data-i="${it.id}"><span class="iic" style="border-color:${rarC(it.r)}">${TYP[it.typ].ic}</span><span class="in" style="color:${rarC(it.r)}">${esc(it.name)}</span>${it.lock ? '<span class="lk">🔒</span>' : ''}${it.set ? '<span class="lk" style="color:#ffd100">◈</span>' : ''}${it.sockets.length ? `<span class="il">◯${it.sockets.length}</span>` : ''}<span class="il">${it.ilvl}</span>${up ? '<span class="up">▲</span>' : ''}</div>`;
}
function renderPanel(force) {
  const p = $('panel');
  if (!force && tab === 'verw') return;
  const fn = { ausr: pAusr, tasche: pTasche, dorf: pDorf, handel: pHandel, werte: pWerte, fert: pFert, forsch: pForsch, chronik: pChronik, verw: pVerw }[tab];
  const st = p.scrollTop; p.innerHTML = fn(); p.scrollTop = st;
  if (tab === 'dorf') dorfLive();
  if (tab === 'handel') { hLive(); hPreview(); }
}
function pAusr() {
  let h = '', grp = null;
  for (const sl of SLOTS) {
    if (sl.g !== grp) { if (grp) h += '</div>'; grp = sl.g; h += `<div class="box"><h3>${grp}</h3>`; }
    const it = G.equip[sl.id], cand = !it && G.bag.some(i => i.typ === sl.t);
    h += `<div class="slot" data-a="${it ? 'show' : 'pick'}" data-i="${it ? it.id : ''}" data-s="${sl.id}"><span class="sn">${sl.n}</span>`;
    h += it ? `<span class="iic" style="border-color:${rarC(it.r)}">${TYP[it.typ].ic}</span><span class="in" style="color:${rarC(it.r)}">${esc(it.name)}</span>${it.sockets.length || it.hasMeta ? `<span class="il">${'●'.repeat(it.sockets.filter(Boolean).length + (it.metaS ? 1 : 0))}${'○'.repeat(it.sockets.filter(x => !x).length + (it.hasMeta && !it.metaS ? 1 : 0))}</span>` : ''}<span class="il">${it.ilvl}</span>` : `<span class="in mut">— leer —${cand ? ' <span class="up">▲</span>' : ''}</span>`;
    h += '</div>';
  }
  return h + '</div>';
}
function pTasche() {
  const lim = bagLimit();
  let h = `<div class="box"><h3>Taschen <small>${G.bag.length} / ${lim}</small></h3>`;
  const fl = [['alle', 'Alle'], ['Rüstung', 'Rüstung'], ['Schmuck', 'Schmuck'], ['Waffen', 'Waffen'], ['Taschen & Extras', 'Extras'], ['up', '▲ Besser']];
  h += `<div class="chips">${fl.map(f => `<span class="chip${bagFilter === f[0] ? ' on' : ''}" data-a="filt" data-f="${f[0]}">${f[1]}</span>`).join('')}</div>`;
  let items = G.bag.slice();
  if (bagFilter === 'up') items = items.filter(isUpgradeCached);
  else if (bagFilter !== 'alle') items = items.filter(i => SLOTS.find(s => s.t === i.typ).g === bagFilter);
  items.sort((a, b) => b.r - a.r || b.ilvl - a.ilvl);
  h += items.length ? items.map(i => itemRow(i)).join('') : '<div class="mut">Nichts hier.</div>';
  h += `<div class="row" style="margin-top:6px"><span class="sp mut" style="font-size:12px">Alles bis einschließlich</span><select id="salvR">${RAR.map((r, i) => `<option value="${i}" ${i === 2 ? 'selected' : ''}>${r.n}</option>`).join('')}</select><button class="gb sm red" data-a="bulk">Zerlegen</button></div>`;
  h += `<div class="mut" style="font-size:11px">Gesperrte Teile (🔒) und Teile, die besser als deine Ausrüstung sind (▲), bleiben erhalten.</div>`;
  h += `<div class="row"><span class="sp mut" style="font-size:12px">Neue Beute automatisch zerlegen bis</span><select data-a="autosalv" id="autoS"><option value="-1">aus</option>${RAR.map((r, i) => `<option value="${i}" ${G.opt.autoSalv === i ? 'selected' : ''}>${r.n}</option>`).join('')}</select></div></div>`;
  // Ressourcen
  h += `<div class="box"><h3>Ressourcen</h3><div class="grid2">${Object.keys(RES).map(k => `<span style="color:${RES[k].c}">${RES[k].ic} ${RES[k].n}</span><span class="v">${fmt(G.res[k])}</span>`).join('')}</div></div>`;
  // Edelsteine
  const gm = {}; for (const g of G.gems) { const n = gemName(g); (gm[n] = gm[n] || { g, n: 0 }).n++; }
  h += `<div class="box"><h3>Edelsteine <small>${G.gems.length}</small></h3>`;
  h += Object.values(gm).length ? Object.values(gm).sort((a, b) => b.g.t - a.g.t).map(x => { const c = x.g.meta ? META[x.g.meta].c : GEM_FARBE[x.g.c].c; return `<div class="row"><span class="gem ${x.g.meta ? 'meta' : ''}" style="background:${c};color:${c}"></span><span class="sp" style="color:${c}">${gemName(x.g)} ×${x.n}</span><span class="il">${gemText(x.g)}</span></div>`; }).join('') : '<div class="mut" style="font-size:12px">Noch keine. Einsetzen über das Ausrüstungsteil (auf den Sockel tippen).</div>';
  h += '</div><div class="box"><h3>Verzauberungen <small>' + G.enchants.length + '</small></h3>';
  h += G.enchants.length ? G.enchants.slice().sort((a, b) => b.t - a.t).map(e => `<div class="row"><span class="gem" style="background:${ENCH_FAM[e.fam].c};color:${ENCH_FAM[e.fam].c}"></span><span class="sp" style="color:${ENCH_FAM[e.fam].c}">${ENCH_GRP_N[e.grp]} · ${ENCH_FAM[e.fam].n}</span><span class="il">${fmtStat(e.stat, e.val)}</span></div>`).join('') : '<div class="mut" style="font-size:12px">Noch keine. Anwenden über das Ausrüstungsteil (✨ Verzaubern).</div>';
  return h + '</div>';
}
function statRow(n, v) { return `<span>${n}</span><span class="v">${v}</span>`; }
function pWerte() {
  const ci = countInfo(), K2 = 50 + 12 * G.wave, red = Math.min(75, S.armorTot / (S.armorTot + K2) * 100);
  let h = `<div class="box"><h3>Wächter <small>Stufe ${G.hero.lvl}</small></h3><div class="grid2">`;
  h += statRow('Lebenspunkte', fmt(S.maxHp)) + statRow('Rüstung', `${fmt(S.armorTot)} (−${red.toFixed(1)} % in Welle ${G.wave})`);
  h += statRow('Gesamtschaden/s (geschätzt)', fmt(S.dps));
  const wn = { nahkampf: 'Nahkampf', fernkampf: 'Fernkampf', magie: 'Magie' };
  for (const k in S.w) { const w = S.w[k]; h += statRow(`${wn[k]}${w.wt ? ' (' + WAFFE[w.wt].n + ')' : ' (Fäuste)'}`, `${fmt(w.dps)}/s · ${deD(w.spd.toFixed(2))} Angr./s · Reichw. ${w.range}`); }
  h += '</div></div><div class="box"><h3>Werte</h3><div class="grid2">';
  for (const k of ['str', 'agi', 'int', 'sta']) h += statRow(STAT[k].n, Math.round(S[k]));
  for (const k of ['crit', 'critdmg', 'haste', 'leech', 'dodge', 'block', 'regen', 'luck', 'xp', 'dmgAll', 'dmgMelee', 'dmgRanged', 'dmgMagic', 'hpPct', 'armorPct']) h += statRow(STAT[k].n, deD(r1(S[k])) + ' %');
  h += statRow('Seltenheitsglück', deD(r1(S.rarLuck)) + ' %') + statRow('Schaden gg. Champions/Helden', deD(r1(S.vsChamp)) + ' %') + statRow('Schaden gg. Bosse/Urtümer', deD(r1(S.vsBoss)) + ' %') + statRow('Schaden gg. Titanen', deD(r1(S.vsTitan)) + ' %');
  h += '</div></div><div class="box"><h3>Kombinationsboni</h3>';
  // Sets
  for (const k in SETS) { const n = ci.sets[k] || 0; h += `<div style="margin-bottom:6px"><b style="color:#ffd100">${SETS[k].n}</b> <span class="mut">(${n}/8)</span>${SETS[k].b.map(b => `<div style="font-size:12px" class="${n >= b[0] ? 'grn' : 'mut'}">(${b[0]}) ${b[2]}</div>`).join('')}</div>`; }
  h += `<div style="margin-bottom:6px"><b class="ser" style="color:var(--gold)">Gleiche Rüstungsart (alle 8 Teile)</b>${Object.keys(ARMOR_T).map(t => `<div style="font-size:12px" class="${(ci.armor[t] || 0) >= 8 ? 'grn' : 'mut'}">${ARMOR_T[t].n} ${ci.armor[t] || 0}/8: ${ARMOR_COMBO[t][1]}</div>`).join('')}</div>`;
  const pr = activePair();
  h += `<div style="margin-bottom:6px"><b class="ser" style="color:var(--gold)">Waffenpaar (Nahkampf + Fernkampf)</b>${PAARE.map(p => `<div style="font-size:12px" class="${pr === p ? 'grn' : 'mut'}">${WAFFE[p[0]].n} + ${WAFFE[p[1]].n} – ${p[2]}: ${p[4]}</div>`).join('')}</div>`;
  h += `<div style="margin-bottom:6px"><b class="ser" style="color:var(--gold)">Verzauberungsfamilien</b>${Object.keys(ENCH_FAM).map(f => `<div style="font-size:12px"><span style="color:${ENCH_FAM[f].c}">${ENCH_FAM[f].n}</span> <span class="mut">(${ci.fam[f] || 0})</span> ${ENCH_FAM[f].b.map(b => `<span class="${(ci.fam[f] || 0) >= b[0] ? 'grn' : 'mut'}">(${b[0]}) ${b[2]}</span>`).join(' · ')}</div>`).join('')}</div>`;
  const ms = metaState();
  h += `<div><b class="ser" style="color:var(--gold)">Meta-Edelstein (Kopf)</b><div style="font-size:12px" class="${ms && ms.ok ? 'grn' : 'mut'}">${ms ? `${ms.m.n}: ${ms.m.t} – ${ms.ok ? 'aktiv' : 'Bedingung nicht erfüllt'}` : 'Kein Meta-Edelstein eingesetzt'}</div><div class="mut" style="font-size:11px">Eingesetzte Steine: ${Object.keys(GEM_FARBE).map(c => `${GEM_FARBE[c].n} ${ci.gems[c] || 0}`).join(', ')}</div></div></div>`;
  return h;
}
function skillBonus(id) {
  const l = skill(id).l;
  if (WAFFE[id]) return `+${deD(r1(l * 1.5))} % Schaden`;
  if (ARMOR_T[id]) return `+${l} % Rüstung (anteilig je Teil)`;
  if (id === 'ausweichen') return `+${deD(r1(l * 0.1))} % Ausweichen`;
  if (id === 'blocken') return `+${deD(r1(l * 0.15))} % Blocken (mit Schild)`;
  if (id === 'zaehigkeit') return `+${deD(r1(l * 0.5))} % Lebenspunkte`;
  return '';
}
function pFert() {
  let h = `<div class="box"><h3>Heldenstufe <small>${G.hero.lvl}</small></h3><div class="pb gold"><i style="width:${G.hero.xp / heroNeed(G.hero.lvl) * 100}%"></i></div><div class="mut" style="font-size:11px;margin-top:3px">${fmt(G.hero.xp)} / ${fmt(heroNeed(G.hero.lvl))} EP · je Stufe +1 Stärke/Beweglichkeit/Intellekt, +2 Ausdauer</div></div>`;
  for (const [g, ids] of SKILLS) {
    h += `<div class="box"><h3>${g}</h3>`;
    for (const id of ids) { const s = skill(id), n = skillNeed(s.l); h += `<div class="row" style="display:block"><div style="display:flex;justify-content:space-between"><span>${SKILL_N[id]} <b class="ser" style="color:var(--gold)">${s.l}</b></span><span class="mut" style="font-size:12px">${skillBonus(id)}</span></div><div class="pb"><i style="width:${s.x / n * 100}%"></i></div></div>`; }
    h += '</div>';
  }
  return h + '<div class="mut" style="font-size:11px;padding:0 4px">Fertigkeiten steigen durch Benutzen: Waffen beim Treffen, Rüstung beim Getroffenwerden (je nach getragenen Teilen), Ausweichen und Blocken, wenn sie auslösen, Zähigkeit durch erlittenen Schaden.</div>';
}
function costHtml(c) { return Object.entries(c).map(([k, v]) => `<span style="color:${(G.res[k] || 0) >= v ? RES[k].c : 'var(--red)'}">${RES[k].ic} ${fmt(v)}</span>`).join(''); }
function pForsch() {
  let h = `<div class="box"><h3>Laufende Forschung <small>Plätze ${G.research.act.length} / ${resSlots()}</small></h3>`;
  for (const a of G.research.act) {
    const r = RESEARCH.find(x => x.id === a.id), p = (Date.now() - a.start) / (a.end - a.start) * 100;
    h += `<div class="row" style="display:block"><div style="display:flex;justify-content:space-between"><span>${r.n} → Stufe ${(G.research.lv[r.id] || 0) + 1}</span><span class="mut">${fmtT((a.end - Date.now()) / 1000)}</span></div><div class="pb"><i style="width:${Math.min(100, p)}%"></i></div><div style="margin-top:4px"><button class="gb sm red" data-a="rcancel" data-r="${r.id}">Abbrechen (50 % zurück)</button></div></div>`;
  }
  if (!G.research.act.length) h += '<div class="mut" style="font-size:12px">Keine laufende Forschung.</div>';
  if (resSlots() < 3) { const c = slotCost(resSlots() + 1), ok = canAfford(c); h += `<div class="row" style="border:0;margin-top:4px"><button class="gb sm${ok ? ' on' : ''}" data-a="rslot" ${ok ? '' : 'disabled'}>Platz ${resSlots() + 1} freischalten</button><span class="cost sp" style="font-size:12px">${costHtml(c)}</span></div>`; }
  h += '</div>';
  const full = G.research.act.length >= resSlots();
  const kats = [...new Set(RESEARCH.map(r => r.kat))];
  for (const k of kats) {
    const open = G.opt.openKat[k] !== false;
    h += `<div class="box"><h3 class="kat" data-a="kat" data-k="${k}">${open ? '▾' : '▸'} ${k}</h3>`;
    if (open) {
      const list = RESEARCH.filter(r => r.kat === k).sort((x, y) => researchTime(x, G.research.lv[x.id] || 0) - researchTime(y, G.research.lv[y.id] || 0));
      for (const r of list) {
        const lv = G.research.lv[r.id] || 0, max = lv >= r.max;
        const c = researchCost(r, lv), run = isResearching(r.id), can = !max && !full && !run && canAfford(c);
        h += `<div class="row" style="display:block"><div style="display:flex;justify-content:space-between;gap:6px"><span><b>${r.n}</b> <span class="mut">${lv}/${r.max}</span></span>${max ? '<span class="grn">Maximal</span>' : (run ? '<span class="mut">läuft …</span>' : `<button class="gb sm${can ? ' on' : ''}" data-a="rstart" data-r="${r.id}" ${can ? '' : 'disabled'}>Erforschen</button>`)}</div><div class="mut" style="font-size:12px">${r.d}${lv ? ' · gesamt ' + r.d.replace(/[\d,]+/, m => deD(r1(parseFloat(m.replace(',', '.')) * lv))) : ''}</div>${max ? '' : `<div class="cost" style="font-size:12px">${costHtml(c)} <span class="mut">⏱ ${fmtT(researchTime(r, lv))}</span></div>`}</div>`;
      }
    }
    h += '</div>';
  }
  return h;
}

function fmtH(h) { h = ((h % 24) + 24) % 24; const m = Math.round(h * 60); return `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; }
function optSel(b, key, list, label) {
  return `<select data-dsel="${key}" data-id="${b.id}"><option value="zufall">${label}</option>${list.map(([v, n]) => `<option value="${v}" ${b[key] === v ? 'selected' : ''}>${n}</option>`).join('')}</select>`;
}
function bewHtml(b) {
  const B = BERUFE[b.beruf];
  let h = `<div class="bew"><div class="row" style="border:0;padding:2px 0"><span class="sp"><b class="ser" style="color:var(--gold)">${b.n}</b> <span class="mut">Stufe ${b.lvl}</span></span>`;
  h += `<select data-dsel="beruf" data-id="${b.id}">${Object.keys(BERUFE).map(k => `<option value="${k}" ${k === b.beruf ? 'selected' : ''}>${BERUFE[k].n}</option>`).join('')}</select><button class="gb sm red" data-a="fire" data-id="${b.id}">✕</button></div>`;
  h += `<div class="pb gold"><i id="dx_${b.id}" style="width:${b.xp / bewNeed(b.lvl) * 100}%"></i></div>`;
  h += `<div class="mut" style="font-size:11px;margin:3px 0" id="ds_${b.id}"></div>`;
  if (B.tasks.length > 1) h += `<select data-dsel="task" data-id="${b.id}" style="width:100%;margin-bottom:4px">${B.tasks.map(t => `<option value="${t}" ${t === b.task ? 'selected' : ''}>${TASKS[t]}</option>`).join('')}</select>`;
  else h += `<div style="font-size:12px;margin-bottom:4px">${TASKS[b.task]}</div>`;
  const o = [];
  if (b.task === 'ruestung') o.push(optSel(b, 'opt', Object.keys(TYP).map(k => [k, TYP[k].n]), 'Zufälliger Platz'));
  if (b.task === 'schleifen' || b.task === 'rohstein') o.push(optSel(b, 'opt', Object.keys(GEM_FARBE).map(k => [k, GEM_FARBE[k].n]), 'Beliebige Farbe'));
  if (b.task === 'rolle') { o.push(optSel(b, 'opt', Object.keys(ENCH_GRP).map(k => [k, ENCH_GRP_N[k]]), 'Zufällige Gruppe')); o.push(optSel(b, 'opt2', Object.keys(ENCH_FAM).map(k => [k, ENCH_FAM[k].n]), 'Zufällige Familie')); }
  if (b.task === 'sammeln') o.push(optSel(b, 'opt', DORF_RES.map(k => [k, RES[k].ic + ' ' + RES[k].n]), 'Gemischt'));
  if (o.length) h += `<div style="display:flex;gap:4px;flex-wrap:wrap;margin-bottom:4px">${o.join('')}</div>`;
  if (b.task !== 'sammeln') { const ti = taskInfo(b); if (ti.cost) h += `<div class="cost" style="font-size:11px">Je Auftrag: ${costHtml(ti.cost)} <span class="mut">⏱ ${fmtT(ti.min * 60)} (Grundzeit)</span></div>`; }
  h += `<div class="pb"><i id="dp_${b.id}" style="width:0"></i></div><div style="font-size:11px;margin-top:2px" id="dt_${b.id}"></div></div>`;
  return h;
}
function pDorf() {
  const D = G.dorf, pl = dorfPlaetze(), now = Date.now();
  let h = `<div class="box"><h3>Dorf <small>Bewohner ${D.bew.length} / ${pl}</small></h3>`;
  const ab = cfg('bewohnerAb'), alle = Math.max(1, cfg('bewohnerAlle'));
  const next = G.cleared < ab ? ab : ab + (Math.floor((G.cleared - ab) / alle) + 1) * alle;
  h += `<div class="mut" style="font-size:12px">Nächster Bewohnerplatz nach Welle ${next} (gehalten bis jetzt: ${G.cleared})</div>`;
  h += `<div class="grid2" style="margin:6px 0">${DORF_RES.map(k => `<span style="color:${RES[k].c}">${RES[k].ic} ${RES[k].n}</span><span class="v">${fmt(G.res[k])}</span>`).join('')}</div>`;
  const hc = hireKosten();
  h += D.bew.length < pl ? `<button class="gb on" data-a="hire">Bewohner anwerben</button> <span class="cost" style="font-size:12px">${Object.keys(hc).length ? costHtml(hc) : '<span class="grn">kostenlos</span>'}</span>` : '<div class="mut" style="font-size:12px">Alle Plätze belegt.</div>';
  h += '</div>';
  for (const id of Object.keys(GEBAEUDE)) {
    const g = GEBAEUDE[id], L = D.geb[id], mx = gebMax(id), c = gebKosten(id);
    h += `<div class="box"><h3>${g.ic} ${g.n} <small>Stufe ${L}${mx !== Infinity ? ' / ' + mx : ''}</small></h3>`;
    if (id === 'rathaus') h += `<div class="mut" style="font-size:12px">${g.d}<br>Aktuell: −${Math.round((1 - rabatt()) * 100)} % Kosten im Dorf · +${Math.floor(L / Math.max(1, cfg('rathausPlatzAlle')))} Bewohnerplätze</div>`;
    else h += `<div class="mut" style="font-size:12px">+${(L - 1) * cfg('gebTempo')} % Arbeitstempo für ${{ schmied: 'Schmiede', juwelier: 'Juweliere', verzauberer: 'Verzauberer', sammler: 'Sammler' }[g.beruf]}${id === 'schmiede' ? ', bessere Seltenheit' : id === 'verzauber' ? ', bessere Rollen' : ''}</div>`;
    h += `<div class="row" style="border:0">${L >= mx ? '<span class="mut" style="font-size:12px">Rathaus zuerst ausbauen</span>' : `<button class="gb sm${canAfford(c) ? ' on' : ''}" data-a="upg" data-g="${id}" ${canAfford(c) ? '' : 'disabled'}>Ausbauen</button><span class="cost sp" style="font-size:12px">${costHtml(c)}</span>`}</div>`;
    if (id !== 'rathaus') {
      const bs = D.bew.filter(b => BERUFE[b.beruf].geb === id);
      h += bs.length ? bs.map(bewHtml).join('') : `<div class="mut" style="font-size:12px">Noch kein ${BERUFE[g.beruf].n}.</div>`;
      if (id === 'schmiede') {
        h += `<div style="margin-top:6px"><b class="ser" style="color:var(--gold);font-size:13px">Sockel-Warteschlange</b>`;
        const q = D.sockQ.map(i => findItem(i)).filter(Boolean);
        h += q.length ? q.map(f => `<div class="row"><span class="sp" style="color:${rarC(f.it.r)};font-size:12px">${esc(f.it.name)} <span class="mut">(${f.it.addSock || 0}/${cfg('sockelMax')[f.it.r]})</span></span><button class="gb sm" data-a="unq" data-i="${f.it.id}">✕</button></div>`).join('') : '<div class="mut" style="font-size:11px">Leer. Über einen Gegenstand „🔨 Sockel schlagen lassen“ tippen.</div>';
        h += '</div>';
        h += `<div style="margin-top:6px"><b class="ser" style="color:var(--gold);font-size:13px">Umschmieden-Warteschlange</b>`;
        const rq = D.rerollQ.map(q => ({ q, f: findItem(q.item) })).filter(x => x.f);
        h += rq.length ? rq.map(x => `<div class="row"><span class="sp" style="color:${rarC(x.f.it.r)};font-size:12px">${esc(x.f.it.name)} <span class="mut">(${STAT[x.q.stat].n})</span></span><button class="gb sm" data-a="unrr" data-i="${x.f.it.id}">✕</button></div>`).join('') : '<div class="mut" style="font-size:11px">Leer. Über einen Gegenstand „⚒ Umschmieden“ tippen.</div>';
        h += '</div>';
      }
    }
    h += '</div>';
  }
  h += `<div class="mut" style="font-size:11px;padding:0 4px">Bewohner arbeiten ${cfg('arbeitMin')}–${cfg('arbeitMax')} Std. am Tag zwischen ${cfg('arbeitVon')} und ${cfg('arbeitBis')} Uhr. In der Ruhezeit sammeln sie Erholung (+${cfg('erholungProStunde')} % Tempo je Stunde, höchstens +${cfg('erholungMax')} %), die in den ersten ${deD(r1(erholDauer()))} Arbeitsstunden wirkt.</div>`;
  return h;
}
function dorfLive() {
  const now = Date.now();
  for (const b of G.dorf.bew) {
    const st = bewStatus(b, now), ds = $('ds_' + b.id); if (!ds) continue;
    ds.innerHTML = st.work
      ? `<span class="grn">● Arbeitet</span> (${fmtH(st.s)}–${fmtH(st.e)})${st.er > 0 ? ` · Erholung <b style="color:var(--gold)">+${Math.round(st.er)} %</b> bis ${fmtH(st.erBis)}` : ''} · Tempo ×${deD(r2(bewSpeed(b) * (1 + st.er / 100)))}`
      : `<span style="color:#9fb4ff">☾ Ruht</span> · Erholung gesammelt +${Math.round(st.er)} % · Arbeitsbeginn ${fmtH(st.naechster)}`;
    const dx = $('dx_' + b.id); if (dx) dx.style.width = (b.xp / bewNeed(b.lvl) * 100) + '%';
    const dp = $('dp_' + b.id), dt = $('dt_' + b.id);
    if (b.task === 'sammeln') { dp.style.width = (b.acc * 100) + '%'; dt.innerHTML = st.work ? `<span class="mut">ca. ${deD(r1(cfg('sammelRate') * workMult(b, now)))} Rohstoffe pro Stunde</span>` : '<span class="mut">pausiert (Ruhezeit)</span>'; continue; }
    if (b.job) {
      dp.style.width = (b.job.done / b.job.need * 100) + '%';
      const m = workMult(b, now);
      dt.innerHTML = `<span class="mut">${Math.floor(b.job.done / b.job.need * 100)} % · ${m > 0 ? 'noch ca. ' + fmtT((b.job.need - b.job.done) / m) : 'pausiert (Ruhezeit)'}</span>`;
    } else { dp.style.width = '0'; dt.innerHTML = b.block ? `<span class="redt">${b.block}</span>` : '<span class="mut">wartet auf Arbeitsbeginn</span>'; }
  }
}

let hSel = { v: 'splitter', n: 'holz' };
function fmtUhr(ms) { const d = new Date(ms); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; }
function hPreview() {
  const v = $('hVon'), n = $('hNach'), m = $('hMenge'), o = $('hPrev'); if (!v || !o) return;
  hSel = { v: v.value, n: n.value };
  const menge = Math.floor(+m.value || 0);
  o.innerHTML = v.value === n.value ? '<span class="redt">Gleicher Rohstoff</span>' : `≈ ${fmt(hErhalt(v.value, n.value, menge))} ${RES[n.value].ic} ${RES[n.value].n} <span class="mut">(Lohn ${Math.round(cfg('handelLohn') * 100)} %, Kurs ${Math.round(hKurs() * 100)} %)</span>`;
}
function pHandel() {
  const H = G.handel, rs = Object.keys(RES);
  let h = `<div class="box"><h3>🐴 Rollender Händler <small>Wagen ${H.fahrten.length} / ${hWagen()} unterwegs</small></h3>`;
  h += `<div class="mut" style="font-size:12px">Fährt ${hTakt() === 60 ? 'zur vollen Stunde' : 'alle ' + hTakt() + ' Minuten'} zwischen ${cfg('handelVon')} und ${cfg('handelBis')} Uhr zum Schloss, tauscht dort und kommt zurück. Fahrzeit je Richtung ${deD(r1(hFahrt()))} Min.</div>`;
  h += `<div style="margin-top:6px;font-size:13px" id="hNext"></div><div id="hTrips"></div></div>`;
  // Ladung
  h += `<div class="box"><h3>Ladung für die nächste Abfahrt <small>${fmt(hGeladen())} / ${fmt(hKap())}</small></h3>`;
  h += H.posten.length ? H.posten.map((p, i) => `<div class="row"><span class="sp" style="font-size:13px"><span style="color:${RES[p.von].c}">${fmt(p.menge)} ${RES[p.von].ic} ${RES[p.von].n}</span> → <span style="color:${RES[p.nach].c}">≈ ${fmt(hErhalt(p.von, p.nach, p.menge))} ${RES[p.nach].ic} ${RES[p.nach].n}</span>${G.res[p.von] < p.menge ? ' <span class="redt">(nur ' + fmt(G.res[p.von]) + ' da)</span>' : ''}</span><button class="gb sm" data-a="hdel" data-i="${i}">✕</button></div>`).join('') : '<div class="mut" style="font-size:12px">Noch nichts geladen.</div>';
  const opts = sel => rs.map(k => `<option value="${k}" ${k === sel ? 'selected' : ''}>${RES[k].ic} ${RES[k].n}</option>`).join('');
  h += `<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:8px"><label class="mut" style="font-size:11px">Abgeben<br><select id="hVon" style="width:100%">${opts(hSel.v)}</select></label><label class="mut" style="font-size:11px">Eintauschen gegen<br><select id="hNach" style="width:100%">${opts(hSel.n)}</select></label></div>`;
  h += `<div class="row" style="border:0"><input type="number" id="hMenge" min="1" placeholder="Menge" style="width:110px;text-align:left"><button class="gb sm" data-a="hmax">Max</button><button class="gb sm on" data-a="hadd">Laden</button></div>`;
  h += `<div style="font-size:12px" id="hPrev"></div>`;
  h += `<div class="row" style="border:0;margin-top:4px"><button class="gb sm${H.dauer ? ' on' : ''}" data-a="hdauer">${H.dauer ? '✔ Dauerauftrag an' : 'Dauerauftrag aus'}</button><span class="mut sp" style="font-size:11px">${H.dauer ? 'Jede Abfahrt nimmt dieselbe Ladung mit, solange genug da ist.' : 'Die Ladung fährt einmal mit, danach ist der Wagen leer.'}</span></div></div>`;
  // Kurse
  h += `<div class="box"><h3>Werte beim Schloss <small>Kurs ${Math.round(hKurs() * 100)} %</small></h3><div class="grid2">${rs.map(k => `<span style="color:${RES[k].c}">${RES[k].ic} ${RES[k].n}</span><span class="v">${deD(hWert(k))}</span>`).join('')}</div><div class="mut" style="font-size:11px;margin-top:4px">Beispiel: 100 Splitter → ${hErhalt('splitter', 'holz', 100)} Holz</div></div>`;
  // Ausbau
  h += `<div class="box"><h3>Wagen ausbauen</h3>`;
  for (const k in HANDEL_AUSBAU) {
    const d = HANDEL_AUSBAU[k], L = H.lv[k], mx = L >= d.max, c = mx ? {} : hAusbauKosten(k), ok = !mx && canAfford(c);
    h += `<div class="row" style="display:block"><div style="display:flex;justify-content:space-between;gap:6px"><span><b>${d.n}</b> <span class="mut">${L}/${d.max}</span></span>${mx ? '<span class="grn">Maximal</span>' : `<button class="gb sm${ok ? ' on' : ''}" data-a="hupg" data-k="${k}" ${ok ? '' : 'disabled'}>Ausbauen</button>`}</div><div class="mut" style="font-size:12px">${d.d}</div>${mx ? '' : `<div class="cost" style="font-size:12px">${costHtml(c)}</div>`}</div>`;
  }
  return h + '</div>';
}
function hLive() {
  const H = G.handel, now = Date.now(), n = hNaechste(now + 1), el = $('hNext'); if (!el) return;
  const free = H.fahrten.length < hWagen();
  el.innerHTML = n ? `Nächste Abfahrt: <b style="color:var(--gold)">${new Date(n).toDateString() === new Date(now).toDateString() ? fmtUhr(n) : 'morgen ' + fmtUhr(n)}</b> <span class="mut">(in ${fmtT((n - now) / 1000)})</span>${free ? '' : ' <span class="redt">– alle Wagen unterwegs</span>'}${H.posten.length ? '' : ' <span class="mut">– nichts geladen</span>'}` : '';
  $('hTrips').innerHTML = H.fahrten.map(f => { const p = Math.min(100, (now - f.ab) / (f.an - f.ab) * 100), hin = now < (f.ab + f.an) / 2; return `<div class="row" style="display:block"><div style="font-size:12px">${hin ? '→ unterwegs zum Schloss' : '← auf dem Rückweg'} · zurück um ${fmtUhr(f.an)} <span class="mut">(${fmtT((f.an - now) / 1000)})</span></div><div style="font-size:11px" class="mut">${f.ware.map(w => `${fmt(w.menge)} ${RES[w.von].ic} → ${fmt(w.erhalt)} ${RES[w.nach].ic}`).join(' · ')}</div><div class="pb gold"><i style="width:${p}%"></i></div></div>`; }).join('');
}
document.addEventListener('input', e => { if (e.target.id === 'hMenge') hPreview(); });
function pChronik() {
  const st = G.stats, kills = Object.values(st.kills).reduce((a, b) => a + b, 0);
  let h = `<div class="box"><h3>Statistik</h3><div class="grid2">`;
  h += statRow('Beste Welle', st.bestWave) + statRow('Gehaltene Wellen', G.cleared) + statRow('Spielzeit', fmtT(st.playtime)) + statRow('Besiegte Gegner', fmt(kills));
  for (const k in ET_N) if (st.kills[k]) h += statRow('· ' + ET_N[k], fmt(st.kills[k]));
  h += statRow('Titanen besiegt / überstanden', `${st.titans} / ${st.titansSurvived}`) + statRow('Tode', st.deaths);
  h += statRow('Gefundene Gegenstände', fmt(Object.values(st.items).reduce((a, b) => a + b, 0)));
  for (let i = 0; i < 10; i++) if (st.items[i]) h += `<span style="color:${RAR[i].c}">· ${RAR[i].n}</span><span class="v">${fmt(st.items[i])}</span>`;
  h += '</div></div><div class="box"><h3>Chronik</h3>';
  h += G.log.map(l => { const d = new Date(l.z); return `<div class="log ${l.k}"><span class="z">${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}</span>${l.t}</div>`; }).join('');
  return h + '</div>';
}
function pVerw() {
  let h = `<div class="box"><h3>Verwaltung <small>Version ${VERSION}</small></h3><div class="mut" style="font-size:12px">Alle Werte wirken sofort nach „Speichern“. Standardwerte stehen zusätzlich in data.js im Block HIER ANPASSEN.</div></div>`;
  for (const [g, rows] of CFG_INFO) {
    h += `<div class="box"><h3>${g}</h3>`;
    for (const [k, n] of rows) h += `<div class="cfgrow"><span>${n}</span><input type="number" step="any" data-cfg="${k}" value="${cfg(k)}"></div>`;
    h += '</div>';
  }
  h += `<div class="box"><h3>Seltenheiten</h3><div class="mut" style="font-size:11px;margin-bottom:4px">Gewicht (je höher, desto häufiger) und ab welcher Welle die Seltenheit fallen kann</div>`;
  RAR.forEach((r, i) => { h += `<div class="cfgrow"><span style="color:${r.c}">${r.n}</span><span><input type="number" step="any" style="width:70px" data-arr="gewicht" data-ix="${i}" value="${cfg('gewicht')[i]}"> <input type="number" style="width:56px" data-arr="abWelle" data-ix="${i}" value="${cfg('abWelle')[i]}"></span></div>`; });
  h += '</div>';
  h += `<div class="box"><h3>Zusätzliche Sockel (Schmied)</h3>`;
  RAR.forEach((r, i) => { h += `<div class="cfgrow"><span style="color:${r.c}">${r.n}</span><input type="number" style="width:56px" data-arr="sockelMax" data-ix="${i}" value="${cfg('sockelMax')[i]}"></div>`; });
  h += '</div>';
  h += `<div class="box"><h3>Händler: Wert je Rohstoff</h3>`;
  Object.keys(RES).forEach((k, i) => { h += `<div class="cfgrow"><span style="color:${RES[k].c}">${RES[k].ic} ${RES[k].n}</span><input type="number" step="any" style="width:70px" data-arr="handelWerte" data-ix="${i}" value="${cfg('handelWerte')[i]}"></div>`; });
  h += '</div>';
  h += `<div class="box"><div class="acts" style="margin-top:0"><button class="gb on" data-a="cfgsave">Speichern</button><button class="gb" data-a="cfgreset">Standardwerte</button></div></div>`;
  h += `<div class="box"><h3>Spielstand</h3><div class="acts" style="margin-top:0"><button class="gb" data-a="export">Exportieren</button><button class="gb" data-a="import">Importieren</button><button class="gb red" data-a="wipe">Spiel zurücksetzen</button></div><textarea id="saveTxt" placeholder="Hier erscheint der Export bzw. hier einfügen zum Importieren"></textarea></div>`;
  return h;
}
function panelClick(e) {
  const b = e.target.closest('[data-a]'); if (!b) return;
  const a = b.dataset.a;
  if (a === 'show') showItem(+b.dataset.i);
  else if (a === 'pick') showSlotPicker(b.dataset.s);
  else if (a === 'filt') { bagFilter = b.dataset.f; renderPanel(true); }
  else if (a === 'bulk') {
    const r = +$('salvR').value; let n = 0; const got = {};
    G.bag = G.bag.filter(it => { if (it.r <= r && !it.lock && !isUpgradeCached(it)) { const v = salvage(it, true); for (const k in v) got[k] = (got[k] || 0) + v[k]; n++; return false; } return true; });
    uiToast(n ? `${n} Teile zerlegt: ` + Object.entries(got).map(([k, v]) => `${RES[k].ic}${fmt(v)}`).join(' ') : 'Nichts zu zerlegen'); dirty('bag'); renderPanel(true);
  }
  else if (a === 'hire') {
    const c = hireKosten();
    let h = `<h3>Bewohner anwerben</h3><div class="mut" style="font-size:12px;margin-bottom:6px">Kosten: ${Object.keys(c).length ? costHtml(c) : 'kostenlos'}</div>`;
    for (const k in BERUFE) h += `<div class="itm" data-a="dohire" data-b="${k}"><span class="iic" style="border-color:var(--gold2)">${GEBAEUDE[BERUFE[k].geb].ic}</span><span class="in">${BERUFE[k].n}</span><span class="il">${GEBAEUDE[BERUFE[k].geb].n}</span></div>`;
    openModal(h);
  }
  else if (a === 'upg') { if (gebAusbau(b.dataset.g)) { uiToast(`${GEBAEUDE[b.dataset.g].n} → Stufe ${G.dorf.geb[b.dataset.g]}`); renderPanel(true); } }
  else if (a === 'fire') { const bw = G.dorf.bew.find(x => x.id === +b.dataset.id); if (bw && confirm(`${bw.n} entlassen? Ein laufender Auftrag wird erstattet.`)) { entlassen(bw.id); renderPanel(true); } }
  else if (a === 'unq') { toggleSockQ(+b.dataset.i); renderPanel(true); }
  else if (a === 'unrr') { queueReroll(+b.dataset.i, null); renderPanel(true); }
  else if (a === 'rstart') { if (startResearch(b.dataset.r)) { uiToast('Forschung gestartet'); renderPanel(true); } }
  else if (a === 'rcancel') { if (confirm('Forschung abbrechen? Du erhältst 50 % der Kosten zurück.')) { cancelResearch(b.dataset.r); renderPanel(true); } }
  else if (a === 'rslot') { if (buySlot()) { uiToast(`Forschungsplatz ${resSlots()} freigeschaltet`); renderPanel(true); } }
  else if (a === 'hupg') { if (hAusbau(b.dataset.k)) { uiToast(`${HANDEL_AUSBAU[b.dataset.k].n} → Stufe ${G.handel.lv[b.dataset.k]}`); renderPanel(true); } }
  else if (a === 'hadd') { const v = $('hVon').value, n = $('hNach').value, m = +$('hMenge').value; if (v === n) { uiToast('Gleicher Rohstoff'); return; } if (hAddPosten(v, n, m)) { hSel = { v, n }; renderPanel(true); } else uiToast(hGeladen() + m > hKap() ? 'Wagen ist zu voll' : 'Ungültige Menge'); }
  else if (a === 'hdel') { G.handel.posten.splice(+b.dataset.i, 1); renderPanel(true); }
  else if (a === 'hdauer') { G.handel.dauer = !G.handel.dauer; renderPanel(true); }
  else if (a === 'hmax') { const v = $('hVon').value; $('hMenge').value = Math.max(0, Math.min(Math.floor(G.res[v]), hKap() - hGeladen())); hPreview(); }
  else if (a === 'kat') { G.opt.openKat[b.dataset.k] = G.opt.openKat[b.dataset.k] === false; renderPanel(true); }
  else if (a === 'cfgsave') {
    document.querySelectorAll('[data-cfg]').forEach(i => { const v = parseFloat(i.value), k = i.dataset.cfg; if (isNaN(v)) return; if (v === STANDARD[k]) delete G.cfg[k]; else G.cfg[k] = v; });
    for (const arr of ['gewicht', 'abWelle', 'sockelMax', 'handelWerte']) { const v = cfg(arr).slice(); document.querySelectorAll(`[data-arr=${arr}]`).forEach(i => { const x = parseFloat(i.value); if (!isNaN(x)) v[+i.dataset.ix] = x; }); if (JSON.stringify(v) === JSON.stringify(STANDARD[arr])) delete G.cfg[arr]; else G.cfg[arr] = v; }
    calcStats(); save(); uiToast('Gespeichert'); bgDay = null;
  }
  else if (a === 'cfgreset') { if (confirm('Alle Verwaltungswerte auf Standard zurücksetzen?')) { G.cfg = {}; save(); renderPanel(true); uiToast('Standardwerte wiederhergestellt'); } }
  else if (a === 'export') { save(); const t = btoa(unescape(encodeURIComponent(JSON.stringify(G)))); $('saveTxt').value = t; try { navigator.clipboard.writeText(t); uiToast('In die Zwischenablage kopiert'); } catch (x) { } }
  else if (a === 'import') {
    try { const d = JSON.parse(decodeURIComponent(escape(atob($('saveTxt').value.trim())))); if (!d.hero) throw 0; if (!confirm('Spielstand importieren? Der aktuelle wird überschrieben.')) return; localStorage.setItem(SAVE_KEY, JSON.stringify(d)); location.reload(); }
    catch (x) { uiToast('Ungültiger Spielstand'); }
  }
  else if (a === 'wipe') { if (confirm('Wirklich ALLES zurücksetzen?') && confirm('Ganz sicher? Das kann nicht rückgängig gemacht werden.')) { localStorage.removeItem(SAVE_KEY); G = null; location.reload(); } }
}
document.addEventListener('change', e => {
  if (e.target.id === 'hVon' || e.target.id === 'hNach') { hPreview(); return; }
  const d = e.target.dataset;
  if (d.dsel) { const id = +d.id, v = e.target.value; if (d.dsel === 'beruf') setBeruf(id, v); else setTask(id, d.dsel, v); renderPanel(true); return; }
  if (e.target.id === 'autoS') { G.opt.autoSalv = +e.target.value; uiToast(G.opt.autoSalv < 0 ? 'Auto-Zerlegen aus' : `Auto-Zerlegen bis ${RAR[G.opt.autoSalv].n}`); } });

function showOffline(o) {
  if (!o) return;
  let h = `<h3>Willkommen zurück, Wächter</h3><div class="mut" style="margin-bottom:6px">Du warst ${fmtT(o.sec)} fort. Die Front hat gehalten:</div><div class="grid2">`;
  h += statRow('Erfahrung', '+' + fmt(o.xp)) + (o.lvl1 > o.lvl0 ? statRow('Heldenstufe', `${o.lvl0} → ${o.lvl1}`) : '');
  for (const k in o.res) h += `<span style="color:${RES[k].c}">${RES[k].ic} ${RES[k].n}</span><span class="v">+${fmt(o.res[k])}</span>`;
  h += statRow('Gegenstände gefunden', o.items) + statRow('davon in den Taschen', o.kept) + statRow('automatisch zerlegt', o.salv || 0) + '</div>';
  if (o.salvRes && Object.keys(o.salvRes).length) h += `<div class="mut" style="font-size:11px;margin-top:4px">Zerlegen brachte: ${Object.entries(o.salvRes).map(([k, v]) => `${RES[k].ic} ${fmt(v)}`).join('  ')}</div>`;
  h += `<div class="mut" style="font-size:11px;margin-top:6px">Offline: ${Math.round(cfg('offlineEffizienz') * 100)} % Effizienz, höchstens ${cfg('offlineMaxStunden')} Std. Die Welle bleibt gleich.</div><div class="acts"><button class="gb on" data-a="close">Weiter</button></div>`;
  openModal(h);
}

// ---------- Hauptschleife ----------
let lastT = performance.now(), hiddenAt = 0;
function loop(now) {
  let dt = (now - lastT) / 1000; lastT = now;
  if (dt > 5) {
    const o = applyOffline(dt); W.en = []; W.pr = []; calcStats(); W.hp = S.maxHp; dirty(); showOffline(o); dt = 0;
  }
  dt = Math.min(dt, 0.25);
  while (dt > 0) { const s = Math.min(dt, 0.05); tick(s); T += s; dt -= s; }
  render();
  if (now - lastUi > 150) { lastUi = now; uiRefreshTop(); }
  if (now - lastPanel > 1000) {
    lastPanel = now;
    if (tab === 'dorf') dorfLive();
    if (tab === 'handel') hLive();
    const need = { ausr: UI_FLAGS.equip, tasche: UI_FLAGS.bag, dorf: UI_FLAGS.dorf, handel: UI_FLAGS.handel, werte: UI_FLAGS.stats || true, fert: true, forsch: true, chronik: UI_FLAGS.log, verw: false }[tab];
    if (UI_FLAGS.equip || UI_FLAGS.stats) eqVer++;
    if (need && $('modal').classList.contains('hidden')) { renderPanel(); for (const k in UI_FLAGS) UI_FLAGS[k] = false; }
  }
  requestAnimationFrame(loop);
}
document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
window.addEventListener('pagehide', save);
window.addEventListener('resize', resize);
setInterval(save, 10000);

const off = initGame();
buildStatic(); resize(); renderPanel(true); uiRefreshTop();
if (off) showOffline(off);
requestAnimationFrame(t => { lastT = t; requestAnimationFrame(loop); });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
