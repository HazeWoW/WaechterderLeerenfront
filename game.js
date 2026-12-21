// =====================================================================
//  Wächter der Leerenfront – Spiellogik
// =====================================================================
const VERSION = '1.1.2';
const SAVE_KEY = 'wdl_save_v1';
const FW = 400, FH = 240, HERO_X = 40, HERO_Y = 182;

let G = null;   // Spielstand (wird gespeichert)
let W = null;   // Kampfwelt (flüchtig)
let S = null;   // berechnete Werte
const UI_FLAGS = { bag: true, equip: true, stats: true, skills: true, research: true, log: true, dorf: true, handel: true };

// ---------- Hilfen ----------
const rand = Math.random;
const rnd = (a, b) => a + rand() * (b - a);
const rint = (a, b) => Math.floor(rnd(a, b + 1));
const pick = a => a[Math.floor(rand() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const r1 = v => Math.round(v * 10) / 10;
const r2 = v => Math.round(v * 100) / 100;
const cap1 = s => s.charAt(0).toUpperCase() + s.slice(1);
function cfg(k) { return (G && G.cfg && G.cfg[k] !== undefined) ? G.cfg[k] : STANDARD[k]; }
function dirty(...k) { (k.length ? k : Object.keys(UI_FLAGS)).forEach(x => UI_FLAGS[x] = true); }

function isNight() {
  const h = new Date().getHours(), s = cfg('nachtStart'), e = cfg('nachtEnde');
  return s > e ? (h >= s || h < e) : (h >= s && h < e);
}
function waveFactor(w) { return Math.pow(cfg('wachstum'), (w || G.wave) - 1); }
function isBossWave(w) { return w % cfg('bossAlle') === 0 || w % cfg('urtumAlle') === 0; }
function bossTypeOf(w) { return w % cfg('urtumAlle') === 0 ? 'urtum' : 'boss'; }

// ---------- Spielstand ----------
function newState() {
  return {
    v: VERSION, created: Date.now(), lastTime: Date.now(),
    hero: { lvl: 1, xp: 0 }, wave: 1, cleared: 0, maxWave: 1, auto: true, waveTime: 0,
    skills: {}, equip: {}, bag: [], gems: [], enchants: [],
    res: { splitter: 0, essenz: 0, sonne: 0, urkern: 0, holz: 0, stein: 0, erz: 0, kristall: 0, arkan: 0 },
    research: { lv: {}, act: [], slots: 1 },
    stats: { kills: {}, deaths: 0, titans: 0, titansSurvived: 0, bosses: 0, items: {}, playtime: 0, bestWave: 1 },
    cfg: {}, opt: { autoAbil: true, autoSalv: -1, openKat: {} },
    nextId: 1, log: [], rates: { xp: 0, items: 0, res: {}, skill: {} },
    dorf: newDorf(), handel: newHandel(),
  };
}
function save() {
  if (!G) return;
  G.lastTime = Date.now();
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(G)); } catch (e) { }
}
function load() {
  let raw = null;
  try { raw = localStorage.getItem(SAVE_KEY); } catch (e) { }
  if (raw) {
    try {
      const d = JSON.parse(raw), base = newState();
      G = Object.assign(base, d);
      G.stats = Object.assign(newState().stats, d.stats || {});
      G.opt = Object.assign(newState().opt, d.opt || {});
      G.rates = Object.assign(newState().rates, d.rates || {});
      G.res = Object.assign(newState().res, d.res || {});
      G.research = Object.assign({ lv: {}, act: [], slots: 1 }, d.research || {});
      if (G.research.active) { G.research.act.push(G.research.active); delete G.research.active; }
      G.handel = Object.assign(newHandel(), d.handel || {}); G.handel.lv = Object.assign(newHandel().lv, (d.handel || {}).lv || {});
      G.dorf = Object.assign(newDorf(), d.dorf || {});
      G.dorf.geb = Object.assign(newDorf().geb, (d.dorf || {}).geb || {});
      // Umstellung: alte Standardwerte aus gespeicherter Verwaltung entfernen
      for (const k in G.cfg) { if (ALT_STANDARD[k] && ALT_STANDARD[k].includes(G.cfg[k])) delete G.cfg[k]; else if (JSON.stringify(G.cfg[k]) === JSON.stringify(STANDARD[k])) delete G.cfg[k]; }
      if (G.v !== VERSION) { addLog(`Aktualisiert auf Version ${VERSION}`, 'sys'); G.v = VERSION; }
      return true;
    } catch (e) { }
  }
  G = newState();
  // Startausrüstung
  const start = [['nahkampf', 'schwert'], ['fernkampf', 'bogen'], ['magie', 'feuer']];
  calcStats();
  for (const [t, wt] of start) G.equip[t] = makeItem(t, 1, 0, { wt });
  addLog('Die Leere bricht über die Front herein. Halte stand, Wächter!', 'sys');
  return false;
}

function addLog(t, k) {
  G.log.unshift({ t, k: k || '', z: Date.now() });
  if (G.log.length > 150) G.log.length = 150;
  dirty('log');
}

// ---------- Forschung ----------
function researchCost(r, lv) {
  const c = {};
  for (const k in r.c) {
    const [b, g, ab] = r.c[k];
    if (lv >= ab) c[k] = Math.round(b * 2 * Math.pow(g, lv - ab));
  }
  return c;
}
function researchTime(r, lv) { return Math.min(8 * 3600, Math.round(r.z[0] * Math.pow(r.z[1], lv))); }
function canAfford(c) { for (const k in c) if ((G.res[k] || 0) < c[k]) return false; return true; }
function resSlots() { return G.research.slots || 1; }
function slotCost(n) { // Kosten für Platz n (2 oder 3)
  return n === 2 ? { splitter: cfg('platz2Splitter'), essenz: cfg('platz2Essenz') } : { splitter: cfg('platz3Splitter'), essenz: cfg('platz3Essenz'), sonne: cfg('platz3Sonne') };
}
function buySlot() {
  const n = resSlots() + 1; if (n > 3) return false;
  const c = slotCost(n); if (!canAfford(c)) return false;
  for (const k in c) G.res[k] -= c[k];
  G.research.slots = n; addLog(`Forschungsplatz ${n} freigeschaltet`, 'res'); dirty('research'); return true;
}
function isResearching(id) { return G.research.act.some(a => a.id === id); }
function startResearch(id) {
  const r = RESEARCH.find(x => x.id === id); if (!r || G.research.act.length >= resSlots() || isResearching(id)) return false;
  const lv = G.research.lv[id] || 0; if (lv >= r.max) return false;
  const c = researchCost(r, lv); if (!canAfford(c)) return false;
  for (const k in c) G.res[k] -= c[k];
  G.research.act.push({ id, start: Date.now(), end: Date.now() + researchTime(r, lv) * 1000 });
  dirty('research'); return true;
}
function cancelResearch(id) {
  const i = G.research.act.findIndex(a => a.id === id); if (i < 0) return;
  const a = G.research.act[i], r = RESEARCH.find(x => x.id === a.id), c = researchCost(r, G.research.lv[a.id] || 0);
  for (const k in c) G.res[k] += Math.floor(c[k] * 0.5);
  G.research.act.splice(i, 1); dirty('research');
}
function checkResearch() {
  const now = Date.now();
  for (const a of G.research.act.slice()) {
    if (now < a.end) continue;
    G.research.lv[a.id] = (G.research.lv[a.id] || 0) + 1;
    const r = RESEARCH.find(x => x.id === a.id);
    addLog(`Forschung abgeschlossen: ${r.n} Stufe ${G.research.lv[a.id]}`, 'res');
    G.research.act.splice(G.research.act.indexOf(a), 1); calcStats(); dirty('research', 'stats', 'dorf');
    if (typeof uiToast === 'function') uiToast(`🔬 ${r.n} → Stufe ${G.research.lv[a.id]}`);
  }
}

// ---------- Fertigkeiten ----------
function skill(id) { return G.skills[id] || (G.skills[id] = { l: 0, x: 0 }); }
function skillNeed(l) { return Math.round(15 * Math.pow(1.12, l) + 6 * l); }
function addSkillXp(id, amt) {
  const s = skill(id); s.x += amt * (1 + (S ? S.skillXp : 0) / 100);
  let up = false;
  while (s.x >= skillNeed(s.l)) { s.x -= skillNeed(s.l); s.l++; up = true; }
  if (up) { calcStats(); dirty('skills', 'stats'); if (s.l % 5 === 0) addLog(`${SKILL_N[id]} erreicht Stufe ${s.l}`, 'skill'); }
  if (W && W.acc) W.acc.skill[id] = (W.acc.skill[id] || 0) + amt;
}
function heroNeed(l) { return Math.round(40 * Math.pow(1.15, l - 1) * Math.pow(cfg('epSteigung'), Math.max(0, l - cfg('epAb'))) + 10 * l); }
function probRound(v) { const f = Math.floor(v); return f + (rand() < v - f ? 1 : 0); }
function addHeroXp(amt) {
  G.hero.xp += amt;
  let up = false;
  while (G.hero.xp >= heroNeed(G.hero.lvl)) { G.hero.xp -= heroNeed(G.hero.lvl); G.hero.lvl++; up = true; }
  if (up) {
    calcStats(); if (W) W.hp = S.maxHp; dirty('stats');
    addLog(`Stufenaufstieg! Heldenstufe ${G.hero.lvl}`, 'lvl');
    if (typeof uiToast === 'function') uiToast(`⭐ Heldenstufe ${G.hero.lvl}`);
  }
}

// ---------- Werte ----------
function emptyStats() {
  return {
    str: 5, agi: 5, int: 5, sta: 10, armor: 0, crit: 5, critdmg: 50, haste: 0, leech: 0, dodge: 3, block: 0, luck: 0, xp: 0, regen: 0.5,
    dmgAll: 0, dmgMelee: 0, dmgRanged: 0, dmgMagic: 0, hpPct: 0, armorPct: 0, vsElite: 0, vsChamp: 0, vsBoss: 0, vsTitan: 0,
    skillXp: 0, rarLuck: 0, sockelChance: 0, gemChance: 0, resPct: 0, salvPct: 0, bag: 0, fx: {},
  };
}
function addTo(s, o, mul) {
  for (const k in o) { if (k === 'fx') continue; if (k === 'fxf') continue; s[k] = (s[k] || 0) + o[k] * (mul || 1); }
}
function countInfo() {
  const sets = {}, armor = {}, fam = {}, gems = {};
  for (const sl of SLOTS) {
    const it = G.equip[sl.id]; if (!it) continue;
    if (it.set) sets[it.set] = (sets[it.set] || 0) + 1;
    if (ARMOR_SLOTS.includes(sl.id) && it.at) armor[it.at] = (armor[it.at] || 0) + 1;
    if (it.ench) fam[it.ench.fam] = (fam[it.ench.fam] || 0) + 1;
    for (const g of it.sockets || []) if (g) gems[g.c] = (gems[g.c] || 0) + 1;
  }
  return { sets, armor, fam, gems };
}
function metaState() {
  const k = G.equip.kopf; if (!k || !k.metaS) return null;
  const m = META[k.metaS.meta], gems = countInfo().gems;
  let ok = true; for (const c in m.req) if ((gems[c] || 0) < m.req[c]) ok = false;
  return { m, ok, gems };
}
function calcStats() {
  const s = emptyStats(), L = G.hero.lvl;
  s.str += L; s.agi += L; s.int += L; s.sta += 2 * L;
  const ci = countInfo();
  for (const sl of SLOTS) {
    const it = G.equip[sl.id]; if (!it) continue;
    addTo(s, it.stats);
    for (const g of it.sockets || []) if (g) { const st = GEM_FARBE[g.c].st; s[st] += GEM_WERT[st][g.t]; }
    if (it.ench) s[it.ench.stat] += it.ench.val;
  }
  const ms = metaState(); if (ms && ms.ok) addTo(s, ms.m.eff);
  for (const k in ci.sets) for (const b of SETS[k].b) if (ci.sets[k] >= b[0]) { if (b[1].fx) s.fx[b[1].fx] = 1; else addTo(s, b[1]); }
  for (const k in ci.armor) if (ci.armor[k] >= 8) addTo(s, ARMOR_COMBO[k][0]);
  const pair = activePair(); if (pair) addTo(s, pair[3]);
  for (const k in ci.fam) for (const b of ENCH_FAM[k].b) if (ci.fam[k] >= b[0]) addTo(s, b[1]);
  for (const r of RESEARCH) { const lv = G.research.lv[r.id] || 0; if (lv) addTo(s, r.eff, lv); }
  // Fertigkeiten
  for (const t in ci.armor) s.armorPct += (ci.armor[t] / 8) * skill(t).l * 1.0;
  s.dodge += skill('ausweichen').l * 0.1;
  s.block += skill('blocken').l * 0.15;
  s.hpPct += skill('zaehigkeit').l * 0.5;
  const shield = G.equip.nebenhand && G.equip.nebenhand.wt === 'schild';
  if (!shield) s.block = 0;
  for (const k in CAP) s[k] = Math.min(s[k], CAP[k]);
  s.maxHp = Math.round((100 + s.sta * 10) * (1 + s.hpPct / 100));
  s.armorTot = Math.round(s.armor * (1 + s.armorPct / 100));
  s.shield = shield;
  // Waffen
  s.w = {};
  const prim = { nahkampf: 'str', fernkampf: 'agi', magie: 'int' }, cat = { nahkampf: 'dmgMelee', fernkampf: 'dmgRanged', magie: 'dmgMagic' };
  let dps = 0;
  for (const k of ['nahkampf', 'fernkampf', 'magie']) {
    let it = G.equip[k];
    if (!it && k !== 'nahkampf') continue;
    const wt = it ? it.wt : null;
    const base = it ? { min: it.min, max: it.max, spd: it.spd } : { min: 1, max: 3, spd: 1 };
    let extra = 0;
    if (k === 'nahkampf') { const o = G.equip.nebenhand; if (o && o.wt !== 'schild') extra = (o.min + o.max) / 2 * 0.35; }
    const sk = wt ? skill(wt).l : 0;
    const mult = (1 + s[prim[k]] / 80) * (1 + (s.dmgAll + s[cat[k]]) / 100) * (1 + sk * 0.015);
    const spd = base.spd * (1 + s.haste / 100);
    const avg = ((base.min + base.max) / 2 + extra) * mult;
    const d = avg * spd * (1 + s.crit / 100 * s.critdmg / 100);
    s.w[k] = { wt, min: base.min, max: base.max, extra, mult, spd, range: RANGE[k] + (wt && WAFFE[wt].rg ? WAFFE[wt].rg : 0), dps: d, sch: wt && WAFFE[wt].sch };
    dps += d;
  }
  s.dps = dps;
  S = s;
  if (W && W.hp > s.maxHp) W.hp = s.maxHp;
  return s;
}
function activePair() {
  const m = G.equip.nahkampf, f = G.equip.fernkampf; if (!m || !f) return null;
  return PAARE.find(p => p[0] === m.wt && p[1] === f.wt) || null;
}
function bagLimit() { return cfg('taschenPlaetze') + (S ? S.bag : 0); }

// ---------- Gegenstände ----------
function rollRarity(w, rb, minR, extraTop) {
  const ab = cfg('abWelle'), gw = cfg('gewicht');
  let top = 0; for (let i = 0; i < 10; i++) if (ab[i] <= w) top = i;
  top = Math.min(9, top + (extraTop || 0));
  rb += (S ? S.rarLuck : 0) / 100;
  let sum = 0; const ws = [];
  for (let i = 0; i <= top; i++) { const v = gw[i] * Math.pow(1 + rb, i); ws.push(v); sum += v; }
  let x = rand() * sum, r = 0;
  for (let i = 0; i < ws.length; i++) { x -= ws[i]; if (x <= 0) { r = i; break; } }
  return Math.max(r, Math.min(minR || 0, top));
}
function itemName(it) {
  let noun;
  if (ARMOR_NAMES[it.typ]) noun = ARMOR_NAMES[it.typ][it.at];
  else if (it.wt) noun = it.wt === 'schild' ? 'Schild' : WAFFE[it.wt].n;
  else noun = pick(SIMPLE_NAMES[it.typ] || [TYP[it.typ].n]);
  if (it.set) return noun + ' ' + { waechter: 'des Leerenwächters', fernlaeufer: 'des Sonnenfernläufers', sternenwebe: 'der Sternenwebe' }[it.set];
  if (it.r === 0) return noun;
  return noun + ' ' + pick(SUFFIX);
}
function makeItem(typ, ilvl, r, opt) {
  opt = opt || {};
  const it = { id: G.nextId++, typ, r, ilvl: Math.max(1, Math.round(ilvl)), stats: {}, sockets: [], ench: null, set: null, lock: false };
  const rm = RAR[r].m, tw = TYP[typ].w;
  const base = (3 + it.ilvl * 1.6) * rm * tw * rnd(0.85, 1.15);
  if (opt.set !== undefined) it.set = opt.set;
  else if (r >= 4 && SET_SLOTS.includes(typ) && rand() < cfg('setChance')) it.set = pick(Object.keys(SETS));
  const P = ['str', 'agi', 'int'];
  let prim = it.set ? SETS[it.set].prim : pick(P);
  const st = it.stats;
  if (ARMOR_NAMES[typ]) {
    it.at = it.set ? SETS[it.set].at : (opt.at || pick(Object.keys(ARMOR_T)));
    if (!it.set) prim = ARMOR_T[it.at].prim;
    st[prim] = Math.round(base); st.sta = Math.round(base * 0.8);
    st.armor = Math.round((4 + it.ilvl * 1.5) * rm * tw * ARMOR_T[it.at].m);
  } else if (typ === 'umhang' || typ === 'wappenrock') {
    st[prim] = Math.round(base); st.sta = Math.round(base * 0.7);
    if (typ === 'umhang') st.armor = Math.round((2 + it.ilvl * 0.8) * rm);
  } else if (typ === 'nahkampf' || typ === 'fernkampf' || typ === 'magie') {
    it.wt = opt.wt || pick(WAFFEN_JE[typ]);
    const wd = WAFFE[it.wt], d = (4 + it.ilvl * 2.2) * rm * wd.dm * rnd(0.9, 1.1);
    it.min = Math.max(1, Math.round(d * 0.8)); it.max = Math.max(2, Math.round(d * 1.2)); it.spd = wd.sp;
    prim = { nahkampf: 'str', fernkampf: 'agi', magie: 'int' }[typ];
    st[prim] = Math.round(base * 0.7); st.sta = Math.round(base * 0.5);
  } else if (typ === 'nebenhand') {
    it.wt = opt.wt || pick(WAFFEN_JE.nebenhand);
    if (it.wt === 'schild') {
      st.armor = Math.round((6 + it.ilvl * 2) * rm); st.sta = Math.round(base); st.block = r1(2 + rm * 2);
    } else {
      const wd = WAFFE[it.wt], d = (4 + it.ilvl * 2.2) * rm * wd.dm * 0.6 * rnd(0.9, 1.1);
      it.min = Math.max(1, Math.round(d * 0.8)); it.max = Math.max(2, Math.round(d * 1.2)); it.spd = wd.sp;
      st.str = Math.round(base * 0.5); st.sta = Math.round(base * 0.4);
    }
  } else if (['amulett', 'ohrring', 'ring', 'schmuck'].includes(typ)) {
    st[prim] = Math.round(base); st.sta = Math.round(base * 0.5);
  } else if (typ === 'guerteltasche' || typ === 'beintasche') {
    st.sta = Math.round(base); st.luck = r1(1 + rm); it.plaetze = 2 + r;
  } else if (typ === 'koecher') {
    st.agi = Math.round(base); st.dmgRanged = r1(1 + rm * 1.5);
  } else if (typ === 'insignie') {
    const k = pick(['xp', 'luck', 'dmgAll']); st[k] = r1((1 + it.ilvl * 0.05) * rm);
  } else if (typ === 'rune') {
    const k = pick(['str', 'agi', 'int', 'sta']); st[k] = Math.round(base * 1.6);
  }
  // Zusatzwerte
  const pool = Object.keys(AFF_BASE).filter(k => k !== 'block' || it.wt === 'schild');
  const n = Math.min(RAR[r].aff, pool.length);
  for (let i = 0; i < n; i++) {
    const k = pool.splice(Math.floor(rand() * pool.length), 1)[0];
    const v = AFF_BASE[k] * (1 + it.ilvl * 0.03) * rm * rnd(0.8, 1.2);
    st[k] = (st[k] || 0) + (k === 'regen' ? r2(v) : r1(v));
  }
  // Sockel
  const [mn, mx] = SOCKEL[r]; let ns = rint(mn, mx);
  if (r >= 2 && S && rand() * 100 < S.sockelChance) ns++;
  it.sockets = new Array(Math.min(4, ns)).fill(null);
  if (typ === 'kopf' && r >= 3 && rand() < 0.3) { it.hasMeta = true; it.metaS = null; }
  it.name = itemName(it);
  return it;
}
function makeGem(tier, color) { return { id: G.nextId++, c: color || pick(Object.keys(GEM_FARBE)), t: clamp(tier, 0, 5) }; }
function makeMeta(tier) { return { id: G.nextId++, meta: pick(Object.keys(META)), t: clamp(tier, 0, 5) }; }
function makeEnch(tier) {
  const grp = pick(Object.keys(ENCH_GRP)), stat = pick(ENCH_STAT[grp]), fam = pick(Object.keys(ENCH_FAM));
  const val = ENCH_WERT[stat] * (1 + tier * 0.6) * (stat === 'sta' || stat === 'agi' || stat === 'int' || stat === 'str' ? (1 + G.wave * 0.08) : 1);
  return { id: G.nextId++, grp, stat, fam, t: clamp(tier, 0, 5), val: STAT[stat].pct ? r1(val) : Math.round(val) };
}
function gemName(g) { return g.meta ? `${GEM_TIER[g.t]} ${META[g.meta].n}` : `${GEM_TIER[g.t]} ${GEM_FARBE[g.c].n}`; }
function gemText(g) { if (g.meta) return META[g.meta].t; const st = GEM_FARBE[g.c].st; return fmtStat(st, GEM_WERT[st][g.t]); }
function enchName(e) { return `Verzauberung (${ENCH_GRP_N[e.grp]}): ${ENCH_FAM[e.fam].n}`; }
function deD(v) { return String(v).replace('.', ','); }
function fmtStat(k, v) { const d = STAT[k]; return d.pct ? `+${deD(r1(v))} % ${d.n}` : `+${Math.round(v)} ${d.n}`; }

function itemScore(it) {
  if (!it) return 0;
  const w = { str: 1, agi: 1, int: 1, sta: 0.8, armor: 0.25, crit: 3, critdmg: 1, haste: 3, leech: 5, dodge: 4, block: 3, luck: 1, xp: 0.8, regen: 10, dmgAll: 4, dmgMelee: 2, dmgRanged: 2, dmgMagic: 2, hpPct: 3, armorPct: 1 };
  let s = 0;
  for (const k in it.stats) s += (w[k] || 1) * it.stats[k];
  if (it.min) s += (it.min + it.max) / 2 * it.spd * 2.5;
  s += (it.sockets || []).length * (3 + it.ilvl * 0.4);
  if (it.set) s *= 1.05;
  return s;
}
function slotsFor(typ) { return SLOTS.filter(s => s.t === typ).map(s => s.id); }
function compareSlot(it) {
  const ids = slotsFor(it.typ);
  let best = null, low = Infinity;
  for (const id of ids) { const e = G.equip[id]; if (!e) return id; const sc = itemScore(e); if (sc < low) { low = sc; best = id; } }
  return best;
}
function isUpgrade(it) { const sl = compareSlot(it); return itemScore(it) > itemScore(G.equip[sl]); }

function salvageValue(it) {
  const m = 1 + (S ? S.salvPct : 0) / 100, r = it.r, v = {};
  v.splitter = Math.round((2 + it.ilvl * 0.5) * (1 + r * 0.6) * m);
  if (r >= 3) v.essenz = Math.round((r - 2) * (1 + it.ilvl / 20) * m);
  if (r >= 5) v.sonne = Math.round((r - 4) * m);
  if (r >= 7) v.urkern = Math.round((r - 6) * m);
  if (r >= 1) v.arkan = Math.round(r * (1 + it.ilvl / 30) * m * 0.5);
  return v;
}
function salvage(it, silent) {
  const v = salvageValue(it);
  for (const k in v) G.res[k] += v[k];
  for (const g of it.sockets || []) if (g) G.gems.push(g);
  if (it.metaS) G.gems.push(it.metaS);
  if (!silent) dirty('bag');
  return v;
}
function addToBag(it, crafted) {
  if (!crafted) { G.stats.items[it.r] = (G.stats.items[it.r] || 0) + 1; if (W && W.acc) W.acc.items++; }
  if (!crafted && it.r <= G.opt.autoSalv && !it.set) { salvage(it, true); return; }
  if (G.bag.length >= bagLimit()) { salvage(it, true); if (!W || !W.fullWarn) { addLog('Taschen voll – neue Beute wird automatisch zerlegt.', 'warn'); if (W) W.fullWarn = 1; } return; }
  G.bag.push(it); dirty('bag');
  if (it.r >= 4) addLog(`Beute: <span style="color:${RAR[it.r].c}">[${it.name}]</span>`, 'loot');
}
function equipItem(itemId, slotId) {
  const i = G.bag.findIndex(x => x.id === itemId); if (i < 0) return;
  const it = G.bag[i]; const sl = SLOTS.find(s => s.id === slotId); if (!sl || sl.t !== it.typ) return;
  G.bag.splice(i, 1);
  const old = G.equip[slotId]; if (old) G.bag.push(old);
  G.equip[slotId] = it; calcStats(); dirty();
}
function unequip(slotId) {
  const it = G.equip[slotId]; if (!it) return;
  if (G.bag.length >= bagLimit()) { if (typeof uiToast === 'function') uiToast('Taschen sind voll'); return; }
  delete G.equip[slotId]; G.bag.push(it); calcStats(); dirty();
}
function findItem(id) {
  let it = G.bag.find(x => x.id === id); if (it) return { it, where: 'bag' };
  for (const k in G.equip) if (G.equip[k] && G.equip[k].id === id) return { it: G.equip[k], where: k };
  return null;
}
function socketGem(itemId, idx, gemId) {
  const f = findItem(itemId); if (!f) return; const gi = G.gems.findIndex(g => g.id === gemId); if (gi < 0) return;
  const gem = G.gems[gi];
  if (idx === 'meta') { if (!gem.meta || !f.it.hasMeta) return; if (f.it.metaS) G.gems.push(f.it.metaS); f.it.metaS = gem; }
  else { if (gem.meta) return; if (f.it.sockets[idx]) G.gems.push(f.it.sockets[idx]); f.it.sockets[idx] = gem; }
  G.gems.splice(gi, 1); calcStats(); dirty();
}
function unsocket(itemId, idx) {
  const f = findItem(itemId); if (!f) return;
  if (idx === 'meta') { if (f.it.metaS) { G.gems.push(f.it.metaS); f.it.metaS = null; } }
  else if (f.it.sockets[idx]) { G.gems.push(f.it.sockets[idx]); f.it.sockets[idx] = null; }
  calcStats(); dirty();
}
function enchantable(it) { for (const g in ENCH_GRP) if (ENCH_GRP[g].includes(it.typ)) return g; return null; }
function applyEnch(itemId, enchId) {
  const f = findItem(itemId); if (!f) return; const ei = G.enchants.findIndex(e => e.id === enchId); if (ei < 0) return;
  const e = G.enchants[ei]; if (enchantable(f.it) !== e.grp) return;
  f.it.ench = e; G.enchants.splice(ei, 1); calcStats(); dirty();
}

// ---------- Welt / Kampf ----------
function resetWorld() {
  W = {
    en: [], pr: [], fx: [], eid: 0, spawnT: 1, hp: S.maxHp, absorb: 0, absorbT: 0, dead: 0,
    cd: { schnitt: 3, salve: 5, riss: 7, schild: 0 }, atk: { nahkampf: 0, fernkampf: 0.3, magie: 0.6 },
    bossSpawned: false, bossKilled: false, champ: 0, heldDone: false, titanAt: -1, titanSpawned: false,
    shots: 0, schockCd: 0, banner: null, swing: 0, draw: 0, cast: 0, hurt: 0,
    acc: { t: 0, xp: 0, items: 0, res: {}, skill: {} }, rateT: 0, fullWarn: 0,
  };
}
function startWave(keepTime) {
  if (!keepTime) G.waveTime = 0;
  W.bossSpawned = false; W.bossKilled = false; W.champ = 0; W.heldDone = false; W.titanSpawned = false; W.titanAt = -1;
  if (rand() < cfg('titanChance')) W.titanAt = rnd(15, Math.max(20, cfg('wellenDauer') - cfg('titanDauer') - 5));
  if (G.wave > G.stats.bestWave) G.stats.bestWave = G.wave;
  G.maxWave = Math.max(G.maxWave, G.wave);
  banner(`Welle ${G.wave}`, isBossWave(G.wave) ? (bossTypeOf(G.wave) === 'urtum' ? 'Ein Urtum erwacht' : 'Ein Leerenfürst naht') : '');
}
function changeWave(w) {
  w = clamp(w, 1, G.cleared + 1); if (w === G.wave) return;
  G.wave = w; W.en = []; W.pr = []; startWave();
}
function endWave() {
  const bw = isBossWave(G.wave), ok = !bw || W.bossKilled;
  if (ok) {
    G.cleared = Math.max(G.cleared, G.wave);
    if (G.auto) { G.wave++; addLog(`Welle ${G.wave - 1} gehalten – weiter zu Welle ${G.wave}`, 'wave'); }
  } else addLog(`${ET_N[bossTypeOf(G.wave)]} nicht besiegt – Welle ${G.wave} wird wiederholt`, 'warn');
  startWave();
}
function banner(t, s) { W.banner = { t, s: s || '', life: 2.6 }; }

function chooseType() {
  const w = G.wave, night = isNight();
  if (w >= cfg('championAb') && !night && W.champ < cfg('maxChampions') && rand() < 0.025) { W.champ++; return 'champion'; }
  if (w >= cfg('heldAb') && !night && !W.heldDone && G.waveTime > 40 && rand() < 0.012) { W.heldDone = true; return 'held'; }
  const ps = w >= cfg('schwerAb') ? Math.min(0.25, 0.06 + 0.012 * (w - cfg('schwerAb'))) : 0;
  const pf = w >= cfg('fliegendAb') ? Math.min(0.25, 0.06 + 0.012 * (w - cfg('fliegendAb'))) : 0;
  const x = rand();
  return x < ps ? 'schwer' : x < ps + pf ? 'fliegend' : 'normal';
}
function spawnEnemy(type) {
  const d = ET[type], f = waveFactor(), sh = cfg('skalierAnteil');
  const hp = d.hp * f + sh * S.dps * d.sec, dmg = d.dmg * f + sh * S.maxHp * d.dp;
  let n = d.n;
  if (type === 'boss') n = pick(BOSS_NAMEN); else if (type === 'urtum') n = pick(URTUM_NAMEN);
  else if (type === 'titan') n = pick(TITAN_NAMEN); else if (type === 'held') n = pick(HELD_NAMEN);
  const big = ['boss', 'urtum', 'titan'].includes(type);
  const e = {
    id: ++W.eid, type, n, x: FW + 10 + rand() * 10 + (big ? d.r : 0), y: d.fly ? 70 + rand() * 45 : (big ? 190 : 165 + rand() * 32),
    hp, max: hp, dmg, spd: d.spd * rnd(0.9, 1.1), r: d.r, fly: !!d.fly, atk: rand(), slow: 0, burn: 0, burnD: 0, ph: rand() * 6.28, hit: 0,
  };
  if (type === 'titan') e.life = cfg('titanDauer');
  W.en.push(e);
  return e;
}
function enemyStopX(e) { return HERO_X + 20 + e.r * 0.7; }

let dorfT = 0;
function tick(dt) {
  G.stats.playtime += dt;
  checkResearch();
  dorfT += dt; if (dorfT >= 1) { dorfT = 0; dorfUpdate(Date.now()); handelUpdate(Date.now()); }
  updateFx(dt);
  if (W.banner) { W.banner.life -= dt; if (W.banner.life <= 0) W.banner = null; }
  if (W.dead > 0) { W.dead -= dt; if (W.dead <= 0) { W.hp = S.maxHp; } return; }
  G.waveTime += dt;
  // Spawns
  W.spawnT -= dt;
  if (W.spawnT <= 0) {
    let iv = cfg('spawnIntervall') / (1 + (G.wave - 1) * 0.015);
    if (isNight()) iv /= Math.max(0.05, cfg('nachtFaktor'));
    W.spawnT = iv * rnd(0.7, 1.3);
    if (W.en.length < cfg('maxGegner')) spawnEnemy(chooseType());
  }
  if (isBossWave(G.wave) && !W.bossSpawned && G.waveTime >= 8) {
    W.bossSpawned = true; const t = bossTypeOf(G.wave), b = spawnEnemy(t);
    banner(b.n, t === 'urtum' ? 'Urtum der Leere' : 'Leerenfürst');
  }
  if (W.titanAt >= 0 && !W.titanSpawned && G.waveTime >= W.titanAt) {
    W.titanSpawned = true; const t = spawnEnemy('titan');
    banner('⚠ ' + t.n + ' ⚠', `Ein Titan betritt die Front – ${cfg('titanDauer')} Sekunden`);
    addLog(`Ein Titan erscheint: ${t.n}`, 'boss');
  }
  // Held
  W.hp = Math.min(S.maxHp, W.hp + S.maxHp * S.regen / 100 * dt);
  if (W.absorbT > 0) { W.absorbT -= dt; if (W.absorbT <= 0) W.absorb = 0; }
  W.schockCd -= dt; W.swing -= dt; W.draw -= dt; W.cast -= dt; W.hurt -= dt;
  for (const a of ABIL) W.cd[a.id] = Math.max(0, W.cd[a.id] - dt * (1 + S.haste / 200));
  if (G.opt.autoAbil) for (const a of ABIL) tryAbility(a.id, false);
  heroAttacks(dt);
  updateProjectiles(dt);
  updateEnemies(dt);
  if (G.waveTime >= cfg('wellenDauer')) endWave();
  // Raten für Offline
  W.acc.t += dt;
  if (W.acc.t >= 60) {
    const a = W.acc, k = 0.5, R = G.rates;
    R.xp = R.xp * (1 - k) + a.xp / a.t * k; R.items = R.items * (1 - k) + a.items / a.t * k;
    const rs = new Set([...Object.keys(R.res), ...Object.keys(a.res)]);
    for (const r of rs) R.res[r] = (R.res[r] || 0) * (1 - k) + (a.res[r] || 0) / a.t * k;
    const ss = new Set([...Object.keys(R.skill), ...Object.keys(a.skill)]);
    for (const s of ss) R.skill[s] = (R.skill[s] || 0) * (1 - k) + (a.skill[s] || 0) / a.t * k;
    R.wave = G.wave;
    W.acc = { t: 0, xp: 0, items: 0, res: {}, skill: {} };
  }
}

function inRange(e, k) {
  const w = S.w[k]; if (!w) return false;
  if (k === 'nahkampf' && e.fly) return false;
  return e.x - e.r - HERO_X <= w.range;
}
function nearest(k, excl) {
  let best = null;
  for (const e of W.en) if (!e.dead && inRange(e, k) && (!excl || !excl.has(e.id))) if (!best || e.x < best.x) best = e;
  return best;
}
function rollDmg(k, mul, e) {
  const w = S.w[k];
  let d = (rnd(w.min, w.max) + w.extra) * w.mult * (mul || 1);
  const crit = rand() * 100 < S.crit;
  if (crit) d *= 1 + S.critdmg / 100;
  return { d, crit };
}
function vsMult(e) {
  let m = 1;
  if (['schwer', 'champion', 'held'].includes(e.type)) m *= 1 + S.vsElite / 100;
  if (['champion', 'held'].includes(e.type)) m *= 1 + S.vsChamp / 100;
  if (['boss', 'urtum'].includes(e.type)) m *= 1 + S.vsBoss / 100;
  if (e.type === 'titan') m *= 1 + S.vsTitan / 100;
  return m;
}
function heroAttacks(dt) {
  for (const k of ['nahkampf', 'fernkampf', 'magie']) {
    const w = S.w[k]; if (!w) continue;
    W.atk[k] -= dt; if (W.atk[k] > 0) continue;
    const t = nearest(k);
    if (!t) { W.atk[k] = 0.1; continue; }
    W.atk[k] = 1 / w.spd;
    if (k === 'nahkampf') meleeHit(t, 1);
    else if (k === 'fernkampf') fireArrow(t, 1);
    else castBolt(t, 1);
  }
}
function meleeHit(t, mul) {
  const { d, crit } = rollDmg('nahkampf', mul, t);
  damageEnemy(t, d, crit);
  W.swing = 0.25;
  const w = S.w.nahkampf; if (w.wt) addSkillXp(w.wt, 1);
  const o = G.equip.nebenhand; if (o && o.wt !== 'schild') addSkillXp(o.wt, 0.4);
  if (S.fx.schockwelle && W.schockCd <= 0) {
    W.schockCd = 4; fx('ring', HERO_X + 30, HERO_Y - 10, { r: 70, c: '#c06bff', dur: 0.5 });
    for (const e of W.en) if (!e.dead && !e.fly && e.x - HERO_X < 100) damageEnemy(e, rollDmg('nahkampf', 1.5).d * vsMult(e), false);
  }
}
function fireArrow(t, mul, extraTargets) {
  const w = S.w.fernkampf, { d, crit } = rollDmg('fernkampf', mul, t);
  W.draw = 0.3; W.shots++;
  const mk = (tg, dd, cr) => W.pr.push({ k: 'pfeil', x: HERO_X + 8, y: HERO_Y - 26, tid: tg.id, tx: tg.x, ty: tg.y, spd: w.wt === 'gewehr' ? 520 : 330, d: dd, crit: cr, pierce: S.fx.durchschlag ? 1 : 0, hit: new Set(), wt: w.wt });
  mk(t, d, crit);
  if (S.fx.dreifach && W.shots % 5 === 0) {
    const ex = new Set([t.id]);
    for (let i = 0; i < 2; i++) { const o = nearest('fernkampf', ex) || t; ex.add(o.id); const r = rollDmg('fernkampf', mul, o); mk(o, r.d, r.crit); }
  }
  if (w.wt) addSkillXp(w.wt, 1);
}
function castBolt(t, mul) {
  const w = S.w.magie, { d, crit } = rollDmg('magie', mul, t);
  W.cast = 0.3;
  W.pr.push({ k: 'magie', x: HERO_X + 14, y: HERO_Y - 34, tid: t.id, tx: t.x, ty: t.y, spd: 230, d, crit, sch: w.sch || 'Arkan', hit: new Set() });
  if (w.wt) addSkillXp(w.wt, 1);
}
function updateProjectiles(dt) {
  for (const p of W.pr) {
    const t = W.en.find(e => e.id === p.tid && !e.dead);
    if (t) { p.tx = t.x; p.ty = t.y - (t.fly ? 0 : t.r * 0.6); }
    const dx = p.tx - p.x, dy = p.ty - p.y, dist = Math.hypot(dx, dy), step = p.spd * dt;
    if (dist <= step + (t ? t.r * 0.5 : 2)) {
      p.x = p.tx; p.y = p.ty;
      if (t) {
        projHit(p, t);
        if (p.pierce > 0) {
          p.pierce--; p.hit.add(t.id);
          let nx = null; for (const e of W.en) if (!e.dead && !p.hit.has(e.id) && e.x > t.x && (!nx || e.x < nx.x)) nx = e;
          if (nx) { p.tid = nx.id; continue; }
        }
      }
      p.done = true;
    } else { p.x += dx / dist * step; p.y += dy / dist * step; }
  }
  W.pr = W.pr.filter(p => !p.done);
}
function projHit(p, t) {
  const m = vsMult(t);
  damageEnemy(t, p.d * m, p.crit);
  if (p.k === 'magie') {
    const sc = { Feuer: '#ff7a3d', Frost: '#7fd4ff', Arkan: '#e48cff', Leere: '#9b5cff' }[p.sch];
    fx('burst', p.x, p.y, { c: sc, r: 12, dur: 0.3 });
    if (p.sch === 'Feuer') { t.burn = 3; t.burnD = p.d * 0.2 / 3; }
    if (p.sch === 'Frost') t.slow = 2;
    if (p.sch === 'Leere') splash(t, p.d * 0.4, 40);
    if (S.fx.flaeche) splash(t, p.d * 0.5, 45);
    if (S.fx.leerenbrand && p.crit) { t.burn = 4; t.burnD = Math.max(t.burnD, p.d / 4); }
  }
}
function splash(c, d, r) {
  fx('ring', c.x, c.y, { r, c: '#9b5cff', dur: 0.35 });
  for (const e of W.en) if (!e.dead && e !== c && Math.hypot(e.x - c.x, e.y - c.y) < r + e.r) damageEnemy(e, d * vsMult(e), false);
}
function damageEnemy(e, d, crit) {
  if (e.dead) return;
  e.hp -= d; e.hit = 0.12;
  if (S.leech > 0) W.hp = Math.min(S.maxHp, W.hp + d * S.leech / 100);
  if (crit) fx('crit', e.x, e.y - e.r - 6, { dur: 0.4 });
  if (e.hp <= 0) killEnemy(e);
}
function killEnemy(e) {
  e.dead = true;
  const w = G.wave, d = ET[e.type];
  G.stats.kills[e.type] = (G.stats.kills[e.type] || 0) + 1;
  const xp = d.xp * Math.pow(waveFactor(), 0.75) * (1 + S.xp / 100) * (isNight() ? 1 : 1);
  addHeroXp(xp); W.acc.xp += xp;
  const rm = 1 + S.resPct / 100, gain = { splitter: rand() < 0.5 ? Math.round((1 + Math.floor(w / 8)) * rm) : 0 };
  for (const k in ET_RES[e.type]) {
    let f = 1;
    if (k === 'essenz') f = cfg('essenzFaktor');
    if (k === 'sonne' && (e.type === 'champion' || e.type === 'held')) f = cfg('sonneFaktor');
    gain[k] = probRound(ET_RES[e.type][k] * (1 + Math.floor(w / 20)) * rm * f);
  }
  const dm = 1 + Math.floor(w / 10);
  if (rand() < 0.08) gain[rand() < 0.5 ? 'holz' : 'stein'] = Math.round(dm * rm);
  if (e.type === 'schwer' && rand() < 0.15) gain.erz = Math.round(dm * rm);
  if (e.type === 'fliegend' && rand() < 0.12) gain.kristall = Math.round(dm * rm);
  const el = { champion: 2, held: 3, boss: 5, urtum: 8, titan: 12 }[e.type];
  if (el) for (const k of DORF_RES) gain[k] = (gain[k] || 0) + Math.round(el * dm * rm);
  for (const k in gain) { G.res[k] += gain[k]; W.acc.res[k] = (W.acc.res[k] || 0) + gain[k]; }
  fx('death', e.x, e.y, { c: e.type === 'normal' ? '#9b5cff' : '#c06bff', r: e.r, dur: 0.5 });
  dropLoot(e);
  if (e.type === 'boss' || e.type === 'urtum') {
    W.bossKilled = true; G.stats.bosses++;
    addLog(`${e.n} wurde besiegt!`, 'boss'); banner('Sieg!', `${e.n} ist gefallen`);
  }
  if (e.type === 'titan') { G.stats.titans++; addLog(`TITAN BESIEGT: ${e.n}!`, 'boss'); banner('Titan besiegt!', e.n); }
  if (e.type === 'champion' || e.type === 'held') addLog(`${e.n} besiegt`, 'elite');
  W.en = W.en.filter(x => x !== e);
  if (typeof uiPulse === 'function') uiPulse();
}
function dropLoot(e) {
  const lt = ET_LOOT[e.type], w = G.wave, C = cap1(e.type);
  let n = 0;
  if (['normal', 'schwer', 'fliegend'].includes(e.type)) { if (rand() < cfg('drop' + C) * (1 + S.luck / 100)) n = 1; }
  else n = probRound(cfg('anz' + C));
  const types = Object.keys(TYP);
  for (let i = 0; i < n; i++) {
    const r = rollRarity(w, lt.rb, lt.min, e.type === 'titan' ? 1 : 0);
    addToBag(makeItem(pick(types), w + lt.il, r));
  }
  const sc = cfg('stein' + C);
  if (sc !== undefined) {
    const rolls = e.type === 'titan' ? 2 : 1;
    for (let i = 0; i < rolls; i++) {
      if (rand() < sc * (1 + S.gemChance / 100)) {
        const tier = clamp(Math.floor(w / 12) + lt.gt + (rand() < 0.3 ? 1 : 0), 0, 5);
        let x;
        if (['boss', 'urtum', 'titan'].includes(e.type) && rand() < 0.12) { x = makeMeta(tier); G.gems.push(x); addLog(`Beute: <span style="color:${META[x.meta].c}">${gemName(x)}</span>`, 'loot'); }
        else if (rand() < 0.5) { x = makeGem(tier); G.gems.push(x); if (tier >= 2) addLog(`Beute: <span style="color:${GEM_FARBE[x.c].c}">${gemName(x)}</span>`, 'loot'); }
        else { x = makeEnch(tier); G.enchants.push(x); addLog(`Beute: <span style="color:${ENCH_FAM[x.fam].c}">${enchName(x)}</span>`, 'loot'); }
        dirty('bag');
      }
    }
  }
}
function updateEnemies(dt) {
  for (const e of W.en) {
    if (e.dead) continue;
    e.ph += dt * 4; if (e.hit > 0) e.hit -= dt;
    if (e.burn > 0) { e.burn -= dt; damageEnemy(e, e.burnD * dt, false); if (e.dead) continue; }
    if (e.slow > 0) e.slow -= dt;
    if (e.type === 'titan') {
      e.life -= dt;
      if (e.life <= 0) {
        e.dead = true; G.stats.titansSurvived++;
        const g = { splitter: 15 * G.wave, essenz: 3 + G.wave, sonne: 1 + Math.floor(G.wave / 10) };
        for (const k in g) G.res[k] += g[k];
        addLog(`Der Titan zieht sich zurück. Überstanden! (+${g.splitter} ${RES.splitter.n}, +${g.essenz} ${RES.essenz.n}, +${g.sonne} ${RES.sonne.n})`, 'boss');
        banner('Überstanden!', 'Der Titan zieht sich zurück'); fx('death', e.x, e.y, { c: '#c06bff', r: e.r, dur: 0.8 });
        continue;
      }
    }
    const sx = enemyStopX(e);
    if (e.x > sx) e.x = Math.max(sx, e.x - e.spd * (e.slow > 0 ? 0.7 : 1) * dt);
    else {
      e.atk -= dt;
      if (e.atk <= 0) { e.atk = 1.5; heroHit(e.dmg, e); if (W.dead > 0) break; }
    }
  }
  W.en = W.en.filter(e => !e.dead);
}
function heroHit(dmg, e) {
  if (rand() * 100 < S.dodge) { addSkillXp('ausweichen', 1); fx('text', HERO_X, HERO_Y - 50, { t: 'Ausgewichen', c: '#9fd8ff', dur: 0.7 }); return; }
  if (S.block > 0 && rand() * 100 < S.block) { dmg *= 0.5; addSkillXp('blocken', 1); fx('text', HERO_X, HERO_Y - 50, { t: 'Geblockt', c: '#ffd36b', dur: 0.7 }); }
  const K = 50 + 12 * G.wave, red = Math.min(0.75, S.armorTot / (S.armorTot + K));
  dmg *= 1 - red;
  const ci = countInfo().armor;
  for (const t in ci) addSkillXp(t, ci[t] / 8);
  addSkillXp('zaehigkeit', 0.3);
  if (W.absorb > 0) { const a = Math.min(W.absorb, dmg); W.absorb -= a; dmg -= a; }
  W.hp -= dmg; W.hurt = 0.2;
  if (W.hp <= 0) heroDie(e);
}
function heroDie(e) {
  G.stats.deaths++; W.dead = 3; W.absorb = 0; W.hp = 0; W.pr = [];
  if (e && e.type === 'titan') {
    W.en = W.en.filter(x => x.type !== 'titan');
    addLog('Der Titan hat dich niedergestreckt und zieht weiter – keine Welle verloren.', 'warn');
    banner('Niedergestreckt', 'Der Titan zieht weiter');
  } else {
    const from = G.wave; G.wave = Math.max(1, G.wave - 1); G.auto = false; W.en = [];
    addLog(`Gefallen in Welle ${from}. Zurück zu Welle ${G.wave}, Auto-Fortschritt aus.`, 'death');
    startWave(); banner('Gefallen', `Zurück zu Welle ${G.wave}`);
  }
  if (typeof uiRefreshTop === 'function') uiRefreshTop();
}
function tryAbility(id, manual) {
  if (W.dead > 0 || W.cd[id] > 0) return false;
  const a = ABIL.find(x => x.id === id);
  if (a.k !== 'def' && !S.w[a.k]) return false;
  if (id === 'schnitt') {
    const ts = W.en.filter(e => !e.dead && inRange(e, 'nahkampf')); if (!ts.length) return false;
    W.swing = 0.4; fx('arc', HERO_X + 20, HERO_Y - 14, { c: '#c06bff', dur: 0.35 });
    for (const t of ts) { const r = rollDmg('nahkampf', 4, t); damageEnemy(t, r.d * vsMult(t), r.crit); }
    if (S.w.nahkampf.wt) addSkillXp(S.w.nahkampf.wt, 3);
  } else if (id === 'salve') {
    const ex = new Set(); const ts = [];
    for (let i = 0; i < 5; i++) { const t = nearest('fernkampf', ex) || ts[i % Math.max(1, ts.length)]; if (!t) break; ts.push(t); ex.add(t.id); }
    if (!ts.length) return false;
    ts.forEach((t, i) => setTimeout(() => { if (!t.dead && W.en.includes(t)) fireArrow(t, 1.5); }, i * 90));
  } else if (id === 'riss') {
    let t = null; for (const e of W.en) if (!e.dead && inRange(e, 'magie') && (!t || e.hp > t.hp)) t = e;
    if (!t) return false;
    W.cast = 0.5; fx('riss', t.x, t.y, { r: 50, dur: 0.7 });
    for (const e of W.en) if (!e.dead && Math.hypot(e.x - t.x, e.y - t.y) < 50 + e.r) { const r = rollDmg('magie', 3, e); damageEnemy(e, r.d * vsMult(e), r.crit); }
    if (S.w.magie.wt) addSkillXp(S.w.magie.wt, 3);
  } else if (id === 'schild') {
    if (!manual && W.hp > S.maxHp * 0.6) return false;
    W.absorb = S.maxHp * 0.3; W.absorbT = 10; fx('ring', HERO_X, HERO_Y - 20, { r: 30, c: '#ffe08a', dur: 0.6 });
  }
  W.cd[id] = a.cd;
  return true;
}
function fx(k, x, y, o) { W.fx.push(Object.assign({ k, x, y, t: 0 }, o)); }
function updateFx(dt) { for (const f of W.fx) f.t += dt; W.fx = W.fx.filter(f => f.t < (f.dur || 0.5)); }

// ---------- Offline ----------
function applyOffline(sec) {
  const R = G.rates;
  const t = Math.min(sec, cfg('offlineMaxStunden') * 3600) * cfg('offlineEffizienz');
  if (t < 30 || (!R.xp && !R.items)) return null;
  const sum = { sec: Math.min(sec, cfg('offlineMaxStunden') * 3600), xp: 0, res: {}, items: 0, kept: 0, lvl0: G.hero.lvl };
  const xp = R.xp * t; addHeroXp(xp); sum.xp = Math.round(xp);
  for (const k in R.res) { const v = Math.floor(R.res[k] * t); if (v > 0) { G.res[k] += v; sum.res[k] = v; } }
  for (const k in R.skill) { const v = R.skill[k] * t; if (v > 0) addSkillXp(k, v / (1 + S.skillXp / 100)); }
  const n = Math.min(cfg('offlineMaxItems'), Math.floor(R.items * t)), types = Object.keys(TYP), before = G.bag.length, resVor = Object.assign({}, G.res);
  for (let i = 0; i < n; i++) addToBag(makeItem(pick(types), G.wave, rollRarity(G.wave, 0.08, 0)));
  sum.items = n; sum.kept = G.bag.length - before; sum.lvl1 = G.hero.lvl; sum.salv = n - sum.kept; sum.salvRes = {};
  for (const k in G.res) { const d = G.res[k] - resVor[k]; if (d > 0) sum.salvRes[k] = d; }
  addLog(`Während deiner Abwesenheit: +${sum.xp} EP, ${n} Gegenstände gefunden.`, 'sys');
  return sum;
}


// =====================================================================
//  Dorf
// =====================================================================
function newDorf() { return { bew: [], geb: { rathaus: 1, schmiede: 1, juwelier: 1, verzauber: 1, sammler: 1 }, sockQ: [], rerollQ: [], last: 0, nid: 1 }; }
function dorfPlaetze() {
  const ab = cfg('bewohnerAb'), alle = Math.max(1, cfg('bewohnerAlle'));
  const ausWellen = G.cleared >= ab ? 1 + Math.floor((G.cleared - ab) / alle) : 0;
  return ausWellen + Math.floor(G.dorf.geb.rathaus / Math.max(1, cfg('rathausPlatzAlle')));
}
function rabatt() { return Math.max(0.5, 1 - G.dorf.geb.rathaus * cfg('rathausRabatt') / 100); }
function gebKosten(id) {
  const L = G.dorf.geb[id], c = {}, k = GEBAEUDE[id].k, m = rabatt();
  for (const r in k) c[r] = Math.round(k[r][0] * Math.pow(k[r][1], L - 1) * m);
  return c;
}
function gebMax(id) { return id === 'rathaus' ? Infinity : G.dorf.geb.rathaus; }
function gebAusbau(id) {
  if (G.dorf.geb[id] >= gebMax(id)) return false;
  const c = gebKosten(id); if (!canAfford(c)) return false;
  for (const k in c) G.res[k] -= c[k];
  G.dorf.geb[id]++; addLog(`${GEBAEUDE[id].n} ausgebaut auf Stufe ${G.dorf.geb[id]}`, 'res'); dirty('dorf'); return true;
}
function hireKosten() {
  const n = G.dorf.bew.length; if (n === 0) return {};
  const c = { splitter: Math.round(100 * Math.pow(1.8, n - 1)), holz: Math.round(30 * Math.pow(1.6, n - 1)), stein: Math.round(30 * Math.pow(1.6, n - 1)) };
  for (const k in c) c[k] = Math.round(c[k] * rabatt());
  return c;
}
function anwerben(beruf) {
  if (G.dorf.bew.length >= dorfPlaetze()) return false;
  const c = hireKosten(); if (!canAfford(c)) return false;
  for (const k in c) G.res[k] -= c[k];
  const used = new Set(G.dorf.bew.map(b => b.n));
  const name = BEW_NAMEN.find(n => !used.has(n) && rand() < 0.3) || BEW_NAMEN.find(n => !used.has(n)) || pick(BEW_NAMEN);
  const b = { id: G.dorf.nid++, n: name, beruf, lvl: 0, xp: 0, seed: Math.floor(rand() * 1e9), task: BERUFE[beruf].tasks[0], opt: 'zufall', opt2: 'zufall', job: null, acc: 0, block: '' };
  G.dorf.bew.push(b); addLog(`${name} zieht ins Dorf (${BERUFE[beruf].n})`, 'res'); dirty('dorf'); return b;
}
function entlassen(id) {
  const i = G.dorf.bew.findIndex(b => b.id === id); if (i < 0) return;
  const b = G.dorf.bew[i]; jobRefund(b);
  G.dorf.bew.splice(i, 1); addLog(`${b.n} hat das Dorf verlassen`, 'warn'); dirty('dorf');
}
function setBeruf(id, beruf) {
  const b = G.dorf.bew.find(x => x.id === id); if (!b || b.beruf === beruf) return;
  jobRefund(b); b.beruf = beruf; b.task = BERUFE[beruf].tasks[0]; b.opt = 'zufall'; b.opt2 = 'zufall'; b.acc = 0; dirty('dorf');
}
function setTask(id, k, v) {
  const b = G.dorf.bew.find(x => x.id === id); if (!b) return;
  if (k === 'task' && b.task !== v) { jobRefund(b); b.task = v; b.opt = 'zufall'; b.opt2 = 'zufall'; }
  else if (k === 'opt' || k === 'opt2') { if (b.job) jobRefund(b); b[k] = v; }
  dirty('dorf');
}
function jobRefund(b) {
  if (!b.job) return;
  for (const k in b.job.cost || {}) G.res[k] += b.job.cost[k];
  if (b.job.gems) G.gems.push(...b.job.gems);
  if (b.job.stat) G.dorf.rerollQ.unshift({ item: b.job.item, stat: b.job.stat });
  b.job = null;
}
function bewNeed(l) { return Math.round(60 * Math.pow(1.2, l)); } // Arbeitsminuten
function bewSpeed(b) {
  const geb = BERUFE[b.beruf].geb;
  return (1 + b.lvl * cfg('bewTempo') / 100) * (1 + (G.dorf.geb[geb] - 1) * cfg('gebTempo') / 100) * (1 + (S.dorfTempo || 0) / 100);
}
// Tagesplan (fest je Bewohner und Tag)
function dayKey(ms) { const d = new Date(ms); return d.getFullYear() * 1000 + d.getMonth() * 40 + d.getDate(); }
function sched(b, key) {
  const R = (() => { let s = (b.seed ^ (key * 2654435761)) | 0; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; })();
  const von = cfg('arbeitVon'), bis = cfg('arbeitBis'), fenster = Math.max(1, bis - von);
  const len = Math.min(fenster, cfg('arbeitMin') + R() * Math.max(0, cfg('arbeitMax') - cfg('arbeitMin')));
  const s = von + R() * (fenster - len);
  return { s, e: s + len };
}
function hourOf(ms) { const d = new Date(ms); return d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600; }
function erholung(b, ms) {
  const t = sched(b, dayKey(ms)), p = sched(b, dayKey(ms - 864e5));
  const rest = t.s + 24 - p.e, m = 1 + (S.erholStark || 0) / 100;
  return Math.min(cfg('erholungMax') * m, rest * cfg('erholungProStunde') * m);
}
function erholDauer() { return cfg('erholungDauer') + (S.erholLang || 0); }
function bewStatus(b, ms) {
  const h = hourOf(ms), t = sched(b, dayKey(ms));
  if (h >= t.s && h < t.e) {
    const er = h - t.s < erholDauer() ? erholung(b, ms) : 0;
    return { work: true, er, erBis: t.s + erholDauer(), s: t.s, e: t.e };
  }
  // ruht: bisher gesammelte Erholung
  const m = 1 + (S.erholStark || 0) / 100;
  const restH = h >= t.e ? h - t.e : h + 24 - sched(b, dayKey(ms - 864e5)).e;
  return { work: false, er: Math.min(cfg('erholungMax') * m, restH * cfg('erholungProStunde') * m), s: t.s, e: t.e, naechster: h < t.s ? t.s : sched(b, dayKey(ms + 864e5)).s };
}
function workMult(b, ms) { const st = bewStatus(b, ms); return st.work ? bewSpeed(b) * (1 + st.er / 100) : 0; }

function taskInfo(b) {
  const tier = Math.floor(G.maxWave / 12) + Math.floor(b.lvl / 10);
  const geb = G.dorf.geb[BERUFE[b.beruf].geb];
  switch (b.task) {
    case 'ruestung': { const il = G.maxWave; return { min: cfg('zeitRuestung'), cost: { erz: 8 + Math.round(il * 0.8), holz: 5 + Math.round(il * 0.3), splitter: 20 + il * 3 } }; }
    case 'sockel': {
      const it = sockTarget(); if (!it) return { none: 'Keine Gegenstände in der Warteschlange' };
      const n = it.it.addSock || 0;
      return { min: cfg('zeitSockel') * Math.pow(2, n), cost: { erz: Math.round(30 * Math.pow(3, n)), kristall: Math.round(5 * Math.pow(3, n)), splitter: Math.round(100 * Math.pow(3, n)) }, it };
    }
    case 'umschmieden': {
      const q = rerollTarget(); if (!q) return { none: 'Keine Gegenstände zum Umschmieden in der Warteschlange' };
      const n = q.f.it.reroll || 0, f = Math.pow(1.5, n) * (1 + q.f.it.r);
      return { min: cfg('zeitUmschmieden'), cost: { essenz: Math.round(10 * f), arkan: Math.round(20 * f) }, rq: q };
    }
    case 'schleifen': {
      const tri = findTriple(b.opt); if (!tri) return { none: 'Keine 3 gleichen Edelsteine vorhanden' };
      return { min: cfg('zeitSchleifen') * (tri.t + 1), cost: { kristall: 5 * (tri.t + 1) }, tri };
    }
    case 'rohstein': return { min: cfg('zeitRohstein'), cost: { kristall: 20 + 5 * clamp(tier, 0, 3) }, tier: clamp(tier, 0, 3) };
    case 'rolle': return { min: cfg('zeitRolle'), cost: { arkan: 15 + 5 * clamp(tier, 0, 5), essenz: 3 }, tier: clamp(tier + Math.floor((geb - 1) / 5), 0, 5) };
  }
  return {};
}
function sockTarget() {
  const Q = G.dorf.sockQ;
  while (Q.length) {
    const f = findItem(Q[0]);
    if (f && (f.it.addSock || 0) < cfg('sockelMax')[f.it.r]) return f;
    Q.shift();
  }
  return null;
}
function findTriple(col) {
  const m = {};
  for (const g of G.gems) if (!g.meta && g.t < 5 && (col === 'zufall' || g.c === col)) { const k = g.c + '|' + g.t; (m[k] = m[k] || []).push(g); }
  let best = null;
  for (const k in m) if (m[k].length >= 3) { const t = m[k][0].t; if (!best || t < best.t) best = { t, c: m[k][0].c, gems: m[k].slice(0, 3) }; }
  return best;
}
const PRIM_KEYS = ['armor', 'str', 'agi', 'int', 'sta'];
function rerollStats(it) { return Object.keys(it.stats).filter(k => !PRIM_KEYS.includes(k)); }
function rerollTarget() {
  const Q = G.dorf.rerollQ;
  while (Q.length) { const q = Q[0], f = findItem(q.item); if (f && f.it.stats[q.stat] !== undefined) return { q, f }; Q.shift(); }
  return null;
}
function rerollQueued(itemId) { return G.dorf.rerollQ.find(q => q.item === itemId); }
function queueReroll(itemId, stat) {
  const i = G.dorf.rerollQ.findIndex(q => q.item === itemId);
  if (i >= 0) G.dorf.rerollQ.splice(i, 1);
  if (stat) G.dorf.rerollQ.push({ item: itemId, stat });
  dirty('dorf');
}
function canSockel(it) { return (it.addSock || 0) < cfg('sockelMax')[it.r]; }
function toggleSockQ(id) {
  const i = G.dorf.sockQ.indexOf(id);
  if (i >= 0) G.dorf.sockQ.splice(i, 1); else G.dorf.sockQ.push(id);
  dirty('dorf');
}
function startJob(b) {
  const ti = taskInfo(b);
  if (ti.none) { b.block = ti.none; return false; }
  if (!canAfford(ti.cost)) { b.block = 'Fehlt: ' + Object.entries(ti.cost).filter(([k, v]) => G.res[k] < v).map(([k, v]) => `${RES[k].n} ${Math.floor(G.res[k])}/${v}`).join(', '); return false; }
  for (const k in ti.cost) G.res[k] -= ti.cost[k];
  b.job = { need: ti.min * 60, done: 0, cost: ti.cost };
  if (ti.tri) { for (const g of ti.tri.gems) G.gems.splice(G.gems.indexOf(g), 1); b.job.gems = ti.tri.gems; b.job.tri = { c: ti.tri.c, t: ti.tri.t }; }
  if (ti.it) b.job.item = ti.it.it.id;
  if (ti.rq) { b.job.item = ti.rq.f.it.id; b.job.stat = ti.rq.q.stat; G.dorf.rerollQ.splice(G.dorf.rerollQ.indexOf(ti.rq.q), 1); }
  if (ti.tier !== undefined) b.job.tier = ti.tier;
  b.block = ''; return true;
}
function finishJob(b) {
  const j = b.job, geb = G.dorf.geb[BERUFE[b.beruf].geb];
  b.job = null;
  switch (b.task) {
    case 'ruestung': {
      const types = Object.keys(TYP), typ = b.opt !== 'zufall' && TYP[b.opt] ? b.opt : pick(types);
      const r = rollRarity(G.maxWave, 0.15 + b.lvl * 0.02 + (geb - 1) * 0.03, 1);
      const it = makeItem(typ, G.maxWave, r); addToBag(it, true);
      addLog(`${b.n} hat geschmiedet: <span style="color:${RAR[r].c}">[${it.name}]</span>`, 'loot'); break;
    }
    case 'sockel': {
      const f = findItem(j.item);
      if (f && canSockel(f.it)) { f.it.sockets.push(null); f.it.addSock = (f.it.addSock || 0) + 1; addLog(`${b.n} hat einen Sockel in <span style="color:${RAR[f.it.r].c}">[${f.it.name}]</span> geschlagen`, 'res'); }
      else for (const k in j.cost) G.res[k] += j.cost[k];
      const qi = G.dorf.sockQ.indexOf(j.item); if (qi >= 0) G.dorf.sockQ.splice(qi, 1);
      calcStats(); break;
    }
    case 'umschmieden': {
      const f = findItem(j.item);
      if (f && f.it.stats[j.stat] !== undefined) {
        const it = f.it, old = j.stat;
        const pool = Object.keys(AFF_BASE).filter(k => (k !== 'block' || it.wt === 'schild') && (k === old || it.stats[k] === undefined));
        const k = pick(pool), v = AFF_BASE[k] * (1 + it.ilvl * 0.03) * RAR[it.r].m * rnd(0.8, 1.2);
        delete it.stats[old]; it.stats[k] = k === 'regen' ? r2(v) : r1(v);
        it.reroll = (it.reroll || 0) + 1; calcStats();
        addLog(`${b.n} hat umgeschmiedet: <span style="color:${RAR[it.r].c}">[${it.name}]</span> – ${STAT[old].n} → ${fmtStat(k, it.stats[k])}`, 'res');
      } else for (const k in j.cost) G.res[k] += j.cost[k];
      dirty('equip', 'stats'); break;
    }
    case 'schleifen': { const g = makeGem(j.tri.t + 1, j.tri.c); G.gems.push(g); addLog(`${b.n} hat veredelt: <span style="color:${GEM_FARBE[g.c].c}">${gemName(g)}</span>`, 'loot'); break; }
    case 'rohstein': { const g = makeGem(j.tier, b.opt !== 'zufall' && GEM_FARBE[b.opt] ? b.opt : undefined); G.gems.push(g); break; }
    case 'rolle': {
      let e = makeEnch(j.tier);
      if (b.opt !== 'zufall' && ENCH_GRP[b.opt]) { e.grp = b.opt; e.stat = pick(ENCH_STAT[b.opt]); const v = ENCH_WERT[e.stat] * (1 + e.t * 0.6) * (['sta', 'agi', 'int', 'str'].includes(e.stat) ? (1 + G.wave * 0.08) : 1); e.val = STAT[e.stat].pct ? r1(v) : Math.round(v); }
      if (b.opt2 !== 'zufall' && ENCH_FAM[b.opt2]) e.fam = b.opt2;
      G.enchants.push(e); break;
    }
  }
  dirty('bag', 'dorf');
}
function bewXp(b, min) {
  b.xp += min * (1 + (S.dorfEp || 0) / 100);
  let up = false;
  while (b.xp >= bewNeed(b.lvl)) { b.xp -= bewNeed(b.lvl); b.lvl++; up = true; }
  if (up) { addLog(`${b.n} (${BERUFE[b.beruf].n}) erreicht Stufe ${b.lvl}`, 'skill'); dirty('dorf'); }
}
function dorfUpdate(now) {
  const D = G.dorf;
  if (!D.last) { D.last = now; return; }
  let t = Math.max(D.last, now - 72 * 3600e3);
  while (t < now) {
    const step = Math.min(60000, now - t), mid = t + step / 2, sec = step / 1000;
    for (const b of D.bew) {
      const m = workMult(b, mid); if (m <= 0) continue;
      bewXp(b, sec / 60);
      if (b.task === 'sammeln') {
        b.acc += sec / 3600 * cfg('sammelRate') * m;
        while (b.acc >= 1) {
          b.acc -= 1;
          const k = b.opt !== 'zufall' && RES[b.opt] ? b.opt : pick(DORF_RES);
          G.res[k] += 1;
        }
        continue;
      }
      let left = sec * m;
      while (left > 0) {
        if (!b.job && !startJob(b)) break;
        const need = b.job.need - b.job.done;
        if (left >= need) { left -= need; finishJob(b); } else { b.job.done += left; left = 0; }
      }
    }
    t += step;
  }
  D.last = now;
}


// =====================================================================
//  Rollender Händler
// =====================================================================
function newHandel() { return { lv: { fahrplan: 0, ladung: 0, zug: 0, verhandeln: 0 }, posten: [], dauer: false, fahrten: [], last: 0 }; }
const HANDEL_TAKT = [60, 30, 20, 15];
function hTakt() { return HANDEL_TAKT[Math.min(3, G.handel.lv.fahrplan)]; }
function hWagen() { return Math.min(3, G.handel.lv.fahrplan) + 1; }
function hKap() { return Math.round(cfg('handelKap') * (1 + G.handel.lv.ladung * 0.5)); }
function hFahrt() { return cfg('handelFahrt') * Math.pow(0.92, G.handel.lv.zug); } // Minuten je Richtung
function hKurs() { return Math.min(0.9, cfg('handelKurs') + G.handel.lv.verhandeln * 0.02); }
function hWert(k) { return cfg('handelWerte')[Object.keys(RES).indexOf(k)] || 1; }
function hErhalt(von, nach, menge) { return Math.floor(menge * (1 - cfg('handelLohn')) * hWert(von) / hWert(nach) * hKurs()); }
function hAusbauKosten(k) {
  const d = HANDEL_AUSBAU[k], L = G.handel.lv[k], c = {};
  for (const r in d.k) c[r] = Math.round(d.k[r][0] * Math.pow(d.k[r][1], L));
  return c;
}
function hAusbau(k) {
  const d = HANDEL_AUSBAU[k]; if (G.handel.lv[k] >= d.max) return false;
  const c = hAusbauKosten(k); if (!canAfford(c)) return false;
  for (const r in c) G.res[r] -= c[r];
  G.handel.lv[k]++; addLog(`Händler: ${d.n} auf Stufe ${G.handel.lv[k]}`, 'res'); dirty('handel'); return true;
}
function hGeladen() { return G.handel.posten.reduce((a, p) => a + p.menge, 0); }
function hAddPosten(von, nach, menge) {
  menge = Math.floor(menge); if (!(menge > 0) || von === nach || !RES[von] || !RES[nach]) return false;
  if (hGeladen() + menge > hKap()) return false;
  const p = G.handel.posten.find(x => x.von === von && x.nach === nach);
  if (p) p.menge += menge; else G.handel.posten.push({ von, nach, menge });
  dirty('handel'); return true;
}
function hNaechste(ms) { // nächste Abfahrt ab ms (inklusive)
  const t = hTakt() * 60000;
  let x = Math.ceil(ms / t) * t;
  for (let i = 0; i < 2000; i++, x += t) {
    const d = new Date(x), h = d.getHours() + d.getMinutes() / 60;
    if (d.getSeconds() || d.getMilliseconds()) { x = Math.ceil(x / 60000) * 60000; continue; }
    if (h >= cfg('handelVon') && h <= cfg('handelBis') && d.getMinutes() % hTakt() === 0) return x;
  }
  return null;
}
function hAbfahrt(t) {
  const H = G.handel;
  if (!H.posten.length || H.fahrten.length >= hWagen()) return;
  const ware = [];
  for (const p of H.posten) {
    const m = Math.min(p.menge, Math.floor(G.res[p.von] || 0)); if (m <= 0) continue;
    G.res[p.von] -= m; ware.push({ von: p.von, nach: p.nach, menge: m, erhalt: hErhalt(p.von, p.nach, m) });
  }
  if (!H.dauer) H.posten = [];
  if (!ware.length) return;
  const f = hFahrt();
  H.fahrten.push({ ab: t, an: t + f * 2 * 60000, ware });
  dirty('handel');
}
function hRueckkehr(upTo) {
  const H = G.handel;
  for (const f of H.fahrten.slice()) {
    if (f.an > upTo) continue;
    for (const w of f.ware) G.res[w.nach] += w.erhalt;
    addLog(`Händler zurück: ${f.ware.map(w => `${w.menge} ${RES[w.von].n} → ${w.erhalt} ${RES[w.nach].n}`).join(', ')}`, 'res');
    H.fahrten.splice(H.fahrten.indexOf(f), 1); dirty('handel');
  }
}
function handelUpdate(now) {
  const H = G.handel;
  if (!H.last) { H.last = now; return; }
  let t = Math.max(H.last, now - 72 * 3600e3) + 1;
  for (let i = 0; i < 500; i++) {
    const n = hNaechste(t); if (n === null || n > now) break;
    hRueckkehr(n); hAbfahrt(n); t = n + 1;
  }
  hRueckkehr(now);
  H.last = now;
}

// ---------- Start ----------
function initGame() {
  const had = load();
  calcStats(); resetWorld(); startWave(true);
  let off = null;
  if (had) { const sec = (Date.now() - G.lastTime) / 1000; off = applyOffline(sec); }
  calcStats(); W.hp = S.maxHp;
  dorfUpdate(Date.now()); handelUpdate(Date.now());
  return off;
}
if (typeof module !== 'undefined') module.exports = { initGame, tick, get G() { return G; }, get W() { return W; }, get S() { return S; } };
