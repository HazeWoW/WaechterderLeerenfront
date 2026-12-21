// =====================================================================
//  Wächter der Leerenfront – Daten & Standardwerte
// =====================================================================

// ===== HIER ANPASSEN (Standardwerte – im Spiel unter „Verwaltung“ änderbar) =====
const STANDARD = {
  wellenDauer: 180,        // Sekunden pro Welle
  wachstum: 1.16,          // Gegner-Grundwerte × wachstum^(Welle-1)
  skalierAnteil: 0.15,     // Anteil an Heldenwerten, der auf Gegner aufgeschlagen wird
  spawnIntervall: 1.5,     // Sekunden zwischen zwei Gegnern (Welle 1)
  maxGegner: 40,           // höchstens gleichzeitig auf dem Feld
  nachtStart: 22,          // Uhr
  nachtEnde: 6,            // Uhr
  nachtFaktor: 0.5,        // Gegneranteil nachts (0.5 = 50 %)
  schwerAb: 5,
  fliegendAb: 5,
  championAb: 10,
  heldAb: 20,
  bossAlle: 5,
  urtumAlle: 15,
  maxChampions: 3,         // je Welle
  titanChance: 0.03,       // Chance je Welle (ab Welle 1)
  titanDauer: 60,          // Sekunden, die ein Titan bleibt
  offlineMaxStunden: 12,
  offlineMaxItems: 30,      // höchstens so viele Gegenstände offline
  offlineEffizienz: 0.75,
  taschenPlaetze: 80,
  essenzFaktor: 0.5,       // Anteil Schattenessenz aus Kills
  sonneFaktor: 0.6,        // Anteil Sonnenfragmente von Champions & Helden
  epSteigung: 1.06,        // zusätzliche EP-Steigung je Heldenstufe …
  epAb: 20,                // … ab dieser Stufe
  dropNormal: 0.015, dropSchwer: 0.03, dropFliegend: 0.025,
  anzChampion: 1, anzHeld: 1, anzBoss: 2, anzUrtum: 3, anzTitan: 4,
  steinChampion: 0.2, steinHeld: 0.35, steinBoss: 0.5, steinUrtum: 0.8, steinTitan: 1,
  setChance: 0.12,
  gewicht: [400, 300, 180, 80, 30, 10, 4, 1.5, 0.5, 0.15],
  abWelle: [1, 1, 1, 5, 10, 20, 30, 40, 50, 60],
  // Dorf
  bewohnerAb: 5,           // erster Bewohnerplatz ab Welle
  bewohnerAlle: 5,         // danach alle X Wellen ein Platz
  rathausPlatzAlle: 5,     // alle X Rathausstufen +1 Platz
  rathausRabatt: 2,        // % günstigere Ausbauten je Rathausstufe
  arbeitMin: 10, arbeitMax: 16,   // Arbeitsstunden pro Tag
  arbeitVon: 6, arbeitBis: 22,    // Arbeitsfenster (Uhr)
  erholungProStunde: 2,    // % Arbeitstempo je Ruhestunde
  erholungMax: 20,         // % höchstens
  erholungDauer: 4,        // Stunden, die der Bonus wirkt
  bewTempo: 3,             // % Arbeitstempo je Bewohnerstufe
  gebTempo: 5,             // % Arbeitstempo je Gebäudestufe
  sammelRate: 12,          // Rohstoffe pro Arbeitsstunde (Sammler)
  zeitRuestung: 20, zeitSockel: 30, zeitSchleifen: 10, zeitRohstein: 30, zeitRolle: 30, // Minuten
  sockelMax: [1, 1, 1, 2, 2, 3, 3, 4, 4, 4], // zusätzliche Sockel je Seltenheit
  zeitUmschmieden: 30,     // Minuten
  // Forschungsplätze
  platz2Splitter: 5000, platz2Essenz: 500, platz3Splitter: 25000, platz3Essenz: 2500, platz3Sonne: 50,
  // Rollender Händler
  handelVon: 8, handelBis: 18,   // Abfahrten (Uhr), feste Zeiten
  handelFahrt: 30,         // Minuten je Richtung
  handelKurs: 0.7,         // Schloss tauscht zu 70 % des Werts
  handelLohn: 0.1,         // 10 % der Ware als Lohn
  handelKap: 200,          // Ladung (Einheiten) ohne Ausbau
  // Werte je Rohstoff: Splitter, Essenz, Sonne, Urkern, Holz, Stein, Erz, Kristall, Arkan
  handelWerte: [1, 8, 40, 200, 4, 4, 3, 3, 2],
};
// Alte Standardwerte (für die Umstellung gespeicherter Verwaltungswerte)
const ALT_STANDARD = { dropNormal: [0.04], dropSchwer: [0.07], dropFliegend: [0.06], anzHeld: [2], anzBoss: [3], anzUrtum: [5], anzTitan: [6] };

// Beschriftungen für die Verwaltung
const CFG_INFO = [
  ['Wellen', [
    ['wellenDauer', 'Wellendauer (Sekunden)'], ['wachstum', 'Gegnerwachstum je Welle (Faktor)'],
    ['skalierAnteil', 'Skalieranteil an Heldenwerten'], ['spawnIntervall', 'Sekunden zwischen Gegnern'],
    ['maxGegner', 'Max. Gegner gleichzeitig'],
  ]],
  ['Gegnerarten', [
    ['schwerAb', 'Schwere ab Welle'], ['fliegendAb', 'Fliegende ab Welle'], ['championAb', 'Champions ab Welle'],
    ['heldAb', 'Gegnerische Helden ab Welle'], ['bossAlle', 'Boss alle X Wellen'], ['urtumAlle', 'Urtum alle X Wellen'],
    ['maxChampions', 'Max. Champions je Welle'], ['titanChance', 'Titan-Chance je Welle (0–1)'], ['titanDauer', 'Titan bleibt (Sekunden)'],
  ]],
  ['Held & Ressourcen', [
    ['epSteigung', 'Zusätzliche EP-Steigung je Stufe (Faktor)'], ['epAb', 'EP-Steigung ab Heldenstufe'],
    ['essenzFaktor', 'Schattenessenz aus Kills (Anteil)'], ['sonneFaktor', 'Sonnenfragmente Champion/Held (Anteil)'],
  ]],
  ['Tag & Nacht', [
    ['nachtStart', 'Nacht beginnt (Uhr)'], ['nachtEnde', 'Nacht endet (Uhr)'], ['nachtFaktor', 'Gegneranteil nachts (0–1)'],
  ]],
  ['Beute', [
    ['dropNormal', 'Dropchance Normal'], ['dropSchwer', 'Dropchance Schwer'], ['dropFliegend', 'Dropchance Fliegend'],
    ['anzChampion', 'Teile je Champion'], ['anzHeld', 'Teile je Held'], ['anzBoss', 'Teile je Boss'], ['anzUrtum', 'Teile je Urtum'], ['anzTitan', 'Teile je Titan'],
    ['steinChampion', 'Stein/Rolle-Chance Champion'], ['steinHeld', 'Stein/Rolle-Chance Held'], ['steinBoss', 'Stein/Rolle-Chance Boss'],
    ['steinUrtum', 'Stein/Rolle-Chance Urtum'], ['steinTitan', 'Stein/Rolle-Chance Titan'], ['setChance', 'Set-Chance (ab Episch)'],
    ['taschenPlaetze', 'Taschenplätze (Grundwert)'],
  ]],
  ['Dorf', [
    ['bewohnerAb', 'Erster Bewohnerplatz ab Welle'], ['bewohnerAlle', 'Danach alle X Wellen ein Platz'], ['rathausPlatzAlle', 'Alle X Rathausstufen +1 Platz'],
    ['rathausRabatt', 'Rabatt je Rathausstufe (%)'], ['arbeitMin', 'Arbeitsstunden min.'], ['arbeitMax', 'Arbeitsstunden max.'],
    ['arbeitVon', 'Arbeitsfenster ab (Uhr)'], ['arbeitBis', 'Arbeitsfenster bis (Uhr)'], ['erholungProStunde', 'Erholung je Ruhestunde (%)'],
    ['erholungMax', 'Erholung höchstens (%)'], ['erholungDauer', 'Erholung wirkt (Stunden)'], ['bewTempo', 'Tempo je Bewohnerstufe (%)'],
    ['gebTempo', 'Tempo je Gebäudestufe (%)'], ['sammelRate', 'Sammler: Rohstoffe je Stunde'], ['zeitRuestung', 'Ausrüstung fertigen (Min.)'],
    ['zeitSockel', 'Sockel schlagen (Min.)'], ['zeitUmschmieden', 'Umschmieden (Min.)'], ['zeitSchleifen', 'Edelsteine veredeln (Min.)'], ['zeitRohstein', 'Edelstein schleifen (Min.)'], ['zeitRolle', 'Verzauberungsrolle (Min.)'],
  ]],
  ['Forschungsplätze', [
    ['platz2Splitter', 'Platz 2: Splitter'], ['platz2Essenz', 'Platz 2: Essenz'], ['platz3Splitter', 'Platz 3: Splitter'], ['platz3Essenz', 'Platz 3: Essenz'], ['platz3Sonne', 'Platz 3: Sonnenfragmente'],
  ]],
  ['Rollender Händler', [
    ['handelVon', 'Erste Abfahrt (Uhr)'], ['handelBis', 'Letzte Abfahrt (Uhr)'], ['handelFahrt', 'Fahrzeit je Richtung (Min.)'],
    ['handelKurs', 'Kurs beim Schloss (0–1)'], ['handelLohn', 'Lohn (Anteil der Ware, 0–1)'], ['handelKap', 'Ladung ohne Ausbau'],
  ]],
  ['Offline', [
    ['offlineMaxStunden', 'Offline max. Stunden'], ['offlineMaxItems', 'Offline max. Gegenstände'], ['offlineEffizienz', 'Offline-Effizienz (0–1)'],
  ]],
];

const RAR = [
  { n: 'Schrott', c: '#9d9d9d', m: 0.6, aff: 0 },
  { n: 'Gewöhnlich', c: '#ffffff', m: 0.8, aff: 1 },
  { n: 'Ungewöhnlich', c: '#1eff00', m: 1.0, aff: 2 },
  { n: 'Selten', c: '#0070dd', m: 1.3, aff: 3 },
  { n: 'Episch', c: '#a335ee', m: 1.7, aff: 4 },
  { n: 'Legendär', c: '#ff8000', m: 2.2, aff: 5 },
  { n: 'Artefakt', c: '#e6cc80', m: 2.8, aff: 5 },
  { n: 'Mythisch', c: '#ff3b3b', m: 3.5, aff: 6 },
  { n: 'Uralt', c: '#2ee6d6', m: 4.3, aff: 6 },
  { n: 'Leerengeschmiedet', c: '#c06bff', m: 5.2, aff: 7 },
];
// Sockelanzahl [min,max] je Seltenheit
const SOCKEL = [[0, 0], [0, 0], [0, 1], [0, 1], [1, 1], [1, 2], [2, 2], [2, 3], [3, 3], [3, 3]];

const STAT = {
  str: { n: 'Stärke', p: 1 }, agi: { n: 'Beweglichkeit', p: 1 }, int: { n: 'Intellekt', p: 1 }, sta: { n: 'Ausdauer', p: 1 },
  armor: { n: 'Rüstung', p: 1 }, crit: { n: 'Kritische Trefferchance', pct: 1 }, critdmg: { n: 'Kritischer Schaden', pct: 1 },
  haste: { n: 'Tempo', pct: 1 }, leech: { n: 'Lebensraub', pct: 1 }, dodge: { n: 'Ausweichen', pct: 1 }, block: { n: 'Blocken', pct: 1 },
  luck: { n: 'Beuteglück', pct: 1 }, xp: { n: 'Erfahrung', pct: 1 }, regen: { n: 'Regeneration (LP je s)', pct: 1 },
  dmgAll: { n: 'Schaden', pct: 1 }, dmgMelee: { n: 'Nahkampfschaden', pct: 1 }, dmgRanged: { n: 'Fernkampfschaden', pct: 1 },
  dmgMagic: { n: 'Magieschaden', pct: 1 }, hpPct: { n: 'Lebenspunkte', pct: 1 }, armorPct: { n: 'Rüstung', pct: 1 },
};
// Grundwert sekundärer Affixe (wird mit Stufe & Seltenheit skaliert)
const AFF_BASE = { crit: 0.35, critdmg: 1.4, haste: 0.35, leech: 0.12, dodge: 0.22, block: 0.3, luck: 0.9, xp: 0.9, regen: 0.025 };
const CAP = { crit: 60, haste: 100, dodge: 40, block: 50, leech: 15 };

const ARMOR_T = {
  stoff: { n: 'Stoff', m: 0.4, prim: 'int' }, leder: { n: 'Leder', m: 0.7, prim: 'agi' },
  kette: { n: 'Kette', m: 1.0, prim: 'agi' }, platte: { n: 'Platte', m: 1.4, prim: 'str' },
};
const ARMOR_NAMES = {
  kopf: { stoff: 'Kapuze', leder: 'Haube', kette: 'Kettenhaube', platte: 'Helm' },
  schultern: { stoff: 'Schulterwurf', leder: 'Schulterpolster', kette: 'Schulterstücke', platte: 'Schulterplatten' },
  brust: { stoff: 'Robe', leder: 'Wams', kette: 'Kettenhemd', platte: 'Brustplatte' },
  armschienen: { stoff: 'Manschetten', leder: 'Armbänder', kette: 'Kettenarmschienen', platte: 'Armschienen' },
  haende: { stoff: 'Handschuhe', leder: 'Griffe', kette: 'Kettenhandschuhe', platte: 'Panzerhandschuhe' },
  guertel: { stoff: 'Schärpe', leder: 'Gurt', kette: 'Kettengurt', platte: 'Taillenschutz' },
  beine: { stoff: 'Beinkleider', leder: 'Hose', kette: 'Kettengamaschen', platte: 'Beinplatten' },
  fuesse: { stoff: 'Schuhe', leder: 'Stiefel', kette: 'Kettenstiefel', platte: 'Sabatons' },
};

// Ausrüstungsplätze
const SLOTS = [
  { id: 'kopf', n: 'Kopf', t: 'kopf', g: 'Rüstung' }, { id: 'schultern', n: 'Schultern', t: 'schultern', g: 'Rüstung' },
  { id: 'umhang', n: 'Umhang', t: 'umhang', g: 'Rüstung' }, { id: 'brust', n: 'Brust', t: 'brust', g: 'Rüstung' },
  { id: 'wappenrock', n: 'Wappenrock', t: 'wappenrock', g: 'Rüstung' }, { id: 'armschienen', n: 'Armschienen', t: 'armschienen', g: 'Rüstung' },
  { id: 'haende', n: 'Hände', t: 'haende', g: 'Rüstung' }, { id: 'guertel', n: 'Gürtel', t: 'guertel', g: 'Rüstung' },
  { id: 'beine', n: 'Beine', t: 'beine', g: 'Rüstung' }, { id: 'fuesse', n: 'Füße', t: 'fuesse', g: 'Rüstung' },
  { id: 'hals1', n: 'Amulett 1', t: 'amulett', g: 'Schmuck' }, { id: 'hals2', n: 'Amulett 2', t: 'amulett', g: 'Schmuck' },
  { id: 'ohr1', n: 'Ohrring 1', t: 'ohrring', g: 'Schmuck' }, { id: 'ohr2', n: 'Ohrring 2', t: 'ohrring', g: 'Schmuck' },
  { id: 'ring1', n: 'Ring 1', t: 'ring', g: 'Schmuck' }, { id: 'ring2', n: 'Ring 2', t: 'ring', g: 'Schmuck' },
  { id: 'ring3', n: 'Ring 3', t: 'ring', g: 'Schmuck' }, { id: 'ring4', n: 'Ring 4', t: 'ring', g: 'Schmuck' },
  { id: 'schmuck1', n: 'Schmuckstück 1', t: 'schmuck', g: 'Schmuck' }, { id: 'schmuck2', n: 'Schmuckstück 2', t: 'schmuck', g: 'Schmuck' },
  { id: 'schmuck3', n: 'Schmuckstück 3', t: 'schmuck', g: 'Schmuck' },
  { id: 'nahkampf', n: 'Nahkampf', t: 'nahkampf', g: 'Waffen' }, { id: 'nebenhand', n: 'Nebenhand', t: 'nebenhand', g: 'Waffen' },
  { id: 'fernkampf', n: 'Fernkampf', t: 'fernkampf', g: 'Waffen' }, { id: 'magie', n: 'Magie', t: 'magie', g: 'Waffen' },
  { id: 'guerteltasche', n: 'Gürteltasche', t: 'guerteltasche', g: 'Taschen & Extras' },
  { id: 'beintasche', n: 'Beintasche', t: 'beintasche', g: 'Taschen & Extras' },
  { id: 'koecher', n: 'Köcher', t: 'koecher', g: 'Taschen & Extras' }, { id: 'insignie', n: 'Insignie', t: 'insignie', g: 'Taschen & Extras' },
  { id: 'rune1', n: 'Rune 1', t: 'rune', g: 'Taschen & Extras' }, { id: 'rune2', n: 'Rune 2', t: 'rune', g: 'Taschen & Extras' },
  { id: 'rune3', n: 'Rune 3', t: 'rune', g: 'Taschen & Extras' },
];
const ARMOR_SLOTS = ['kopf', 'schultern', 'brust', 'armschienen', 'haende', 'guertel', 'beine', 'fuesse'];
// Gewichtung der Grundwerte je Typ
const TYP = {
  kopf: { n: 'Kopf', w: 1, ic: '⛑' }, schultern: { n: 'Schultern', w: 0.9, ic: '🛡' }, umhang: { n: 'Umhang', w: 0.8, ic: '🧣' },
  brust: { n: 'Brust', w: 1.2, ic: '🥋' }, wappenrock: { n: 'Wappenrock', w: 0.5, ic: '🚩' }, armschienen: { n: 'Armschienen', w: 0.7, ic: '🦾' },
  haende: { n: 'Hände', w: 0.8, ic: '🧤' }, guertel: { n: 'Gürtel', w: 0.7, ic: '🎗' }, beine: { n: 'Beine', w: 1.1, ic: '👖' },
  fuesse: { n: 'Füße', w: 0.8, ic: '🥾' }, amulett: { n: 'Amulett', w: 0.8, ic: '📿' }, ohrring: { n: 'Ohrring', w: 0.5, ic: '💠' },
  ring: { n: 'Ring', w: 0.6, ic: '💍' }, schmuck: { n: 'Schmuckstück', w: 0.7, ic: '🔮' }, nahkampf: { n: 'Nahkampfwaffe', w: 1, ic: '⚔️' },
  nebenhand: { n: 'Nebenhand', w: 0.8, ic: '🛡️' }, fernkampf: { n: 'Fernkampfwaffe', w: 1, ic: '🏹' }, magie: { n: 'Magiewaffe', w: 1, ic: '🪄' },
  guerteltasche: { n: 'Gürteltasche', w: 0.4, ic: '👝' }, beintasche: { n: 'Beintasche', w: 0.4, ic: '🎒' }, koecher: { n: 'Köcher', w: 0.6, ic: '🎯' },
  insignie: { n: 'Insignie', w: 0.5, ic: '🎖' }, rune: { n: 'Rune', w: 0.5, ic: 'ᛟ' },
};
const SIMPLE_NAMES = {
  umhang: ['Umhang', 'Mantel', 'Cape'], wappenrock: ['Wappenrock', 'Banner-Rock'], amulett: ['Amulett', 'Halskette', 'Anhänger'],
  ohrring: ['Ohrring', 'Ohrstecker'], ring: ['Ring', 'Siegelring', 'Reif'], schmuck: ['Kristall', 'Talisman', 'Götze', 'Splitter'],
  guerteltasche: ['Gürteltasche', 'Beutel'], beintasche: ['Beintasche', 'Schenkeltasche'], koecher: ['Köcher', 'Pfeilköcher'],
  insignie: ['Insignie', 'Abzeichen', 'Emblem'], rune: ['Rune', 'Runenstein', 'Glyphe'],
};

// Waffenarten
const WAFFE = {
  schwert: { n: 'Schwert', k: 'nahkampf', dm: 1.0, sp: 1.0 }, axt: { n: 'Axt', k: 'nahkampf', dm: 1.3, sp: 0.8 },
  streitkolben: { n: 'Streitkolben', k: 'nahkampf', dm: 1.45, sp: 0.7 }, dolch: { n: 'Dolch', k: 'nahkampf', dm: 0.7, sp: 1.5 },
  bogen: { n: 'Bogen', k: 'fernkampf', dm: 1.0, sp: 0.9, rg: 0 }, armbrust: { n: 'Armbrust', k: 'fernkampf', dm: 1.5, sp: 0.6, rg: 15 },
  gewehr: { n: 'Gewehr', k: 'fernkampf', dm: 1.8, sp: 0.5, rg: 30 },
  feuer: { n: 'Feuerstab', k: 'magie', dm: 1.0, sp: 0.8, sch: 'Feuer' }, frost: { n: 'Froststab', k: 'magie', dm: 0.9, sp: 0.85, sch: 'Frost' },
  arkan: { n: 'Arkanfokus', k: 'magie', dm: 0.85, sp: 1.2, sch: 'Arkan' }, leere: { n: 'Leerenstab', k: 'magie', dm: 1.2, sp: 0.7, sch: 'Leere' },
  schild: { n: 'Schild', k: 'nebenhand' },
};
const WAFFEN_JE = { nahkampf: ['schwert', 'axt', 'streitkolben', 'dolch'], fernkampf: ['bogen', 'armbrust', 'gewehr'], magie: ['feuer', 'frost', 'arkan', 'leere'], nebenhand: ['schild', 'schild', 'dolch', 'schwert', 'axt'] };
const RANGE = { nahkampf: 40, fernkampf: 230, magie: 340 };

// Präfixe/Suffixe für Namen
const PRAEFIX = ['Rissiger', 'Verwitterter', 'Solider', 'Geschärfter', 'Dämmerlicht-', 'Sonnenglanz-', 'Leerengehärteter', 'Mitternachts-', 'Uralter', 'Leerengeschmiedeter'];
const SUFFIX = ['der Leere', 'des Wächters', 'der Dämmerung', 'des Sonnenbrunnens', 'der Schattenfront', 'des Sternenwebers', 'der Mitternacht', 'des Risses', 'der Ewigen Nacht', 'des Lichtbringers', 'der Frontlinie', 'des Verschlingers'];

// Sets (Boni bei 2/4/6/8 Teilen)
const SETS = {
  waechter: {
    n: 'Rüstung des Leerenwächters', prim: 'str', at: 'platte',
    b: [[2, { armorPct: 10 }, '+10 % Rüstung'], [4, { dmgMelee: 15 }, '+15 % Nahkampfschaden'], [6, { leech: 4 }, '+4 % Lebensraub'], [8, { fx: 'schockwelle' }, 'Nahkampftreffer lösen alle 4 s eine Leerenschockwelle aus (150 % Flächenschaden)']],
  },
  fernlaeufer: {
    n: 'Gewandung des Sonnenfernläufers', prim: 'agi', at: 'leder',
    b: [[2, { haste: 8 }, '+8 % Tempo'], [4, { dmgRanged: 20 }, '+20 % Fernkampfschaden'], [6, { fx: 'durchschlag' }, 'Fernkampfgeschosse durchschlagen 1 weiteren Gegner'], [8, { fx: 'dreifach' }, 'Jeder 5. Fernkampfschuss wird zu 3 Geschossen']],
  },
  sternenwebe: {
    n: 'Ornat der Sternenwebe', prim: 'int', at: 'stoff',
    b: [[2, { hpPct: 8 }, '+8 % Lebenspunkte'], [4, { dmgMagic: 20 }, '+20 % Magieschaden'], [6, { fx: 'flaeche' }, 'Zauber treffen in einer Fläche (50 % Schaden)'], [8, { fx: 'leerenbrand' }, 'Kritische Zauber setzen Leerenbrand (100 % über 4 s)']],
  },
};
const SET_SLOTS = ['kopf', 'schultern', 'umhang', 'brust', 'armschienen', 'haende', 'guertel', 'beine', 'fuesse', 'amulett', 'ring', 'schmuck'];

// Gleiche Rüstungsart (alle 8 Rüstungsteile)
const ARMOR_COMBO = {
  stoff: [{ int: 0, dmgMagic: 15, hpPct: 0 }, '+15 % Magieschaden'], leder: [{ dmgRanged: 15 }, '+15 % Fernkampfschaden'],
  kette: [{ dmgAll: 6, hpPct: 6 }, '+6 % Schaden, +6 % Lebenspunkte'], platte: [{ armorPct: 15, dmgMelee: 10 }, '+15 % Rüstung, +10 % Nahkampfschaden'],
};
// Waffenpaare (Nahkampf + Fernkampf)
const PAARE = [
  ['schwert', 'bogen', 'Klingenwind', { crit: 6 }, '+6 % Kritische Trefferchance'],
  ['axt', 'armbrust', 'Schlachter', { vsElite: 15 }, '+15 % Schaden gegen Schwere, Champions und Helden'],
  ['streitkolben', 'gewehr', 'Donnerhall', { armorPct: 10, dmgAll: 5 }, '+10 % Rüstung, +5 % Schaden'],
  ['dolch', 'bogen', 'Schattenjäger', { haste: 12 }, '+12 % Tempo'],
  ['schwert', 'armbrust', 'Wachposten', { hpPct: 10 }, '+10 % Lebenspunkte'],
  ['axt', 'gewehr', 'Pulverklinge', { critdmg: 20 }, '+20 % Kritischer Schaden'],
  ['dolch', 'armbrust', 'Hinterhalt', { crit: 4, critdmg: 10 }, '+4 % Krit, +10 % Krit-Schaden'],
  ['streitkolben', 'bogen', 'Bollwerk', { block: 6, hpPct: 5 }, '+6 % Blocken, +5 % Lebenspunkte'],
];

// Edelsteine
const GEM_FARBE = {
  rot: { n: 'Rubin', c: '#ff4a4a', st: 'str' }, gruen: { n: 'Smaragd', c: '#4dff6a', st: 'agi' }, blau: { n: 'Saphir', c: '#4da6ff', st: 'int' },
  gelb: { n: 'Topas', c: '#ffd24d', st: 'crit' }, violett: { n: 'Amethyst', c: '#b46bff', st: 'sta' },
};
const GEM_TIER = ['Splitter', 'Rauer', 'Geschliffener', 'Makelloser', 'Perfekter', 'Leerengeschliffener'];
const GEM_WERT = { str: [4, 9, 16, 26, 40, 60], agi: [4, 9, 16, 26, 40, 60], int: [4, 9, 16, 26, 40, 60], sta: [5, 11, 20, 32, 50, 75], crit: [0.4, 0.8, 1.3, 1.9, 2.6, 3.5] };
const META = {
  leere: { n: 'Leeren-Metastein', c: '#c06bff', req: { rot: 2, gelb: 2, violett: 2 }, eff: { dmgAll: 10 }, t: '+10 % Schaden' },
  sonne: { n: 'Sonnen-Metastein', c: '#ffcf4d', req: { gelb: 3, blau: 3 }, eff: { dmgMagic: 10, haste: 6 }, t: '+10 % Magieschaden, +6 % Tempo' },
  waechter: { n: 'Wächter-Metastein', c: '#8fe3ff', req: { violett: 3, gruen: 2 }, eff: { hpPct: 15 }, t: '+15 % Lebenspunkte' },
};

// Verzauberungen
const ENCH_GRP = { waffe: ['nahkampf', 'fernkampf', 'magie'], brust: ['brust'], umhang: ['umhang'], armschienen: ['armschienen'], haende: ['haende'], beine: ['beine'], fuesse: ['fuesse'], ring: ['ring'] };
const ENCH_GRP_N = { waffe: 'Waffe', brust: 'Brust', umhang: 'Umhang', armschienen: 'Armschienen', haende: 'Hände', beine: 'Beine', fuesse: 'Füße', ring: 'Ring' };
const ENCH_FAM = {
  leere: { n: 'Leere', c: '#c06bff', b: [[3, { dmgAll: 5 }, '+5 % Schaden'], [5, { leech: 3 }, '+3 % Lebensraub']] },
  licht: { n: 'Licht', c: '#ffe08a', b: [[3, { hpPct: 8 }, '+8 % Lebenspunkte'], [5, { regen: 0.6 }, '+0,6 % LP/s Regeneration']] },
  flamme: { n: 'Flamme', c: '#ff7a3d', b: [[3, { critdmg: 12 }, '+12 % Kritischer Schaden'], [5, { crit: 4 }, '+4 % Krit']] },
};
const ENCH_STAT = { waffe: ['dmgAll', 'crit', 'haste'], brust: ['sta', 'hpPct'], umhang: ['agi', 'dodge'], armschienen: ['int', 'str'], haende: ['haste', 'crit'], beine: ['sta', 'armorPct'], fuesse: ['dodge', 'sta'], ring: ['critdmg', 'crit', 'luck'] };
const ENCH_WERT = { dmgAll: 2, crit: 1, haste: 1.2, sta: 8, hpPct: 2, agi: 6, dodge: 0.8, int: 6, str: 6, armorPct: 3, critdmg: 3, luck: 3 };

// Ressourcen
const RES = {
  splitter: { n: 'Leerensplitter', ic: '◆', c: '#b48cff' }, essenz: { n: 'Schattenessenz', ic: '✦', c: '#7f6bff' },
  sonne: { n: 'Sonnenfragment', ic: '☀', c: '#ffd36b' }, urkern: { n: 'Urkern', ic: '⬢', c: '#2ee6d6' },
  holz: { n: 'Holz', ic: '🪵', c: '#c9965a' }, stein: { n: 'Stein', ic: '🪨', c: '#a9a3b8' }, erz: { n: 'Erz', ic: '⚒', c: '#d08a5a' },
  kristall: { n: 'Kristallstaub', ic: '❖', c: '#7fd4ff' }, arkan: { n: 'Arkanstaub', ic: '✧', c: '#e48cff' },
};
const MAIN_RES = ['splitter', 'essenz', 'sonne', 'urkern'];
const DORF_RES = ['holz', 'stein', 'erz', 'kristall', 'arkan'];

// Dorf
const GEBAEUDE = {
  rathaus: { n: 'Rathaus', ic: '🏛', d: 'Begrenzt die Stufe aller anderen Gebäude. Je Stufe günstigere Ausbauten, alle paar Stufen ein zusätzlicher Bewohnerplatz.', k: { holz: [80, 1.6], stein: [100, 1.6], splitter: [150, 1.55] } },
  schmiede: { n: 'Schmiede', ic: '⚒', beruf: 'schmied', k: { holz: [40, 1.55], stein: [50, 1.55], erz: [20, 1.5], splitter: [60, 1.5] } },
  juwelier: { n: 'Juweliersstube', ic: '💎', beruf: 'juwelier', k: { holz: [50, 1.55], stein: [40, 1.55], kristall: [20, 1.5], splitter: [60, 1.5] } },
  verzauber: { n: 'Verzauberungsturm', ic: '✨', beruf: 'verzauberer', k: { holz: [40, 1.55], stein: [60, 1.55], arkan: [20, 1.5], splitter: [60, 1.5] } },
  sammler: { n: 'Sammlerhütte', ic: '🪓', beruf: 'sammler', k: { holz: [30, 1.5], stein: [30, 1.5], splitter: [40, 1.5] } },
};
const BERUFE = {
  schmied: { n: 'Schmied', geb: 'schmiede', tasks: ['ruestung', 'sockel', 'umschmieden'] },
  juwelier: { n: 'Juwelier', geb: 'juwelier', tasks: ['schleifen', 'rohstein'] },
  verzauberer: { n: 'Verzauberer', geb: 'verzauber', tasks: ['rolle'] },
  sammler: { n: 'Sammler', geb: 'sammler', tasks: ['sammeln'] },
};
const HANDEL_AUSBAU = {
  fahrplan: { n: 'Fahrplan', d: 'Häufigere Abfahrten und ein Wagen mehr (60 → 30 → 20 → 15 Min.)', max: 3, k: { splitter: [3000, 3], essenz: [300, 3] } },
  ladung: { n: 'Ladekapazität', d: '+50 % Ladung je Stufe', max: 20, k: { splitter: [800, 1.6], essenz: [60, 1.6] } },
  zug: { n: 'Zugtiere', d: '−8 % Fahrzeit je Stufe', max: 10, k: { splitter: [1500, 1.7], essenz: [150, 1.7] } },
  verhandeln: { n: 'Verhandeln', d: '+2 % Kurs je Stufe (bis 90 %)', max: 10, k: { splitter: [2000, 1.8], essenz: [200, 1.8], sonne: [5, 1.6] } },
};
const TASKS = {
  umschmieden: 'Umschmieden (Warteschlange)',
  ruestung: 'Ausrüstung fertigen', sockel: 'Sockel schlagen (Warteschlange)', schleifen: 'Edelsteine veredeln (3 gleiche → 1 höhere Stufe)',
  rohstein: 'Neuen Edelstein schleifen', rolle: 'Verzauberungsrolle herstellen', sammeln: 'Rohstoffe sammeln',
};
const BEW_NAMEN = ['Aelric', 'Bryna', 'Caelan', 'Dorwyn', 'Elisande', 'Faerith', 'Galen', 'Halvar', 'Ilyra', 'Joren', 'Kaela', 'Lorien', 'Maelis', 'Neris', 'Orren', 'Perrin', 'Quillan', 'Rhosyn', 'Saelith', 'Tavon', 'Ulric', 'Velith', 'Wenna', 'Yorick', 'Zarael', 'Ithrin', 'Merel', 'Sorin', 'Talia', 'Brann'];

// Gegnerarten
const ET = {
  normal: { n: 'Leerenkriecher', hp: 30, dmg: 3, spd: 30, r: 9, xp: 2, sec: 1, dp: 0.02 },
  schwer: { n: 'Leerenkoloss', hp: 110, dmg: 7, spd: 17, r: 14, xp: 6, sec: 3, dp: 0.04 },
  fliegend: { n: 'Schattenschwinge', hp: 22, dmg: 3, spd: 38, r: 9, xp: 3, sec: 0.7, dp: 0.02, fly: 1 },
  champion: { n: 'Leerenchampion', hp: 450, dmg: 12, spd: 22, r: 15, xp: 40, sec: 8, dp: 0.06 },
  held: { n: 'Gefallener Held', hp: 1400, dmg: 18, spd: 26, r: 14, xp: 120, sec: 15, dp: 0.08 },
  boss: { n: 'Leerenfürst', hp: 4000, dmg: 30, spd: 14, r: 24, xp: 400, sec: 30, dp: 0.12 },
  urtum: { n: 'Urtum der Leere', hp: 10000, dmg: 45, spd: 11, r: 32, xp: 1200, sec: 50, dp: 0.15 },
  titan: { n: 'Leerentitan', hp: 30000, dmg: 80, spd: 7, r: 46, xp: 3000, sec: 120, dp: 0.3 },
};
const ET_N = { normal: 'Normal', schwer: 'Schwer', fliegend: 'Fliegend', champion: 'Champion', held: 'Held', boss: 'Boss', urtum: 'Urtum', titan: 'Titan' };
const BOSS_NAMEN = ["Xal'thuun der Verschlinger", 'Morvessa, Stimme des Risses', "Kel'vadar der Hohle", 'Ysh-Narûk', 'Fürstin Velkira', "Dra'gul der Schattenbrecher", 'Nhal, das Ende des Lichts', 'Ophrex der Ungesehene'];
const URTUM_NAMEN = ['Urtum Zhar-Ka', 'Der Alte unter dem Riss', "Ul'koth, Erstgeborener", 'Das Flüstern aus der Tiefe'];
const TITAN_NAMEN = ['Leerentitan Azgar', 'Titan Morn-Velar', 'Der Weltenfresser', 'Titan Shar-Ugoth'];
const HELD_NAMEN = ['Gefallener Waldläufer', 'Verderbte Magistrix', 'Schattenritter Daelor', 'Leerenrufer Ithrel', 'Abtrünnige Klingenmeisterin'];
// Rarität-Bonus und Mindest-Seltenheit je Gegnerart
const ET_LOOT = {
  normal: { rb: 0, min: 0, il: 0, gt: 0 }, schwer: { rb: 0.1, min: 0, il: 0, gt: 0 }, fliegend: { rb: 0.05, min: 0, il: 0, gt: 0 },
  champion: { rb: 0.35, min: 2, il: 2, gt: 0 }, held: { rb: 0.5, min: 3, il: 4, gt: 1 }, boss: { rb: 0.7, min: 3, il: 5, gt: 1 },
  urtum: { rb: 1.0, min: 4, il: 8, gt: 2 }, titan: { rb: 1.4, min: 5, il: 10, gt: 2 },
};
// Ressourcen je Kill
const ET_RES = {
  normal: {}, schwer: { essenz: 1 }, fliegend: { essenz: 1 }, champion: { essenz: 3, sonne: 1 }, held: { essenz: 5, sonne: 3 },
  boss: { essenz: 10, sonne: 5, urkern: 1 }, urtum: { essenz: 20, sonne: 10, urkern: 3 }, titan: { essenz: 30, sonne: 15, urkern: 5 },
};

// Fertigkeiten (leveln durch Benutzen)
const SKILLS = [
  ['Nahkampf', ['schwert', 'axt', 'streitkolben', 'dolch']], ['Fernkampf', ['bogen', 'armbrust', 'gewehr']],
  ['Magie', ['feuer', 'frost', 'arkan', 'leere']], ['Rüstung', ['stoff', 'leder', 'kette', 'platte']],
  ['Verteidigung', ['ausweichen', 'blocken', 'zaehigkeit']],
];
const SKILL_N = {
  schwert: 'Schwerter', axt: 'Äxte', streitkolben: 'Streitkolben', dolch: 'Dolche', bogen: 'Bögen', armbrust: 'Armbrüste', gewehr: 'Gewehre',
  feuer: 'Feuermagie', frost: 'Frostmagie', arkan: 'Arkanmagie', leere: 'Leerenmagie', stoff: 'Stoffrüstung', leder: 'Lederrüstung',
  kette: 'Kettenrüstung', platte: 'Plattenrüstung', ausweichen: 'Ausweichen', blocken: 'Blocken', zaehigkeit: 'Zähigkeit',
};

// Fähigkeiten
const ABIL = [
  { id: 'schnitt', n: 'Leerenschnitt', ic: '⚔', cd: 10, k: 'nahkampf', t: '400 % Nahkampfschaden an allen Gegnern in Nahkampfreichweite' },
  { id: 'salve', n: 'Salve', ic: '➶', cd: 14, k: 'fernkampf', t: '5 Geschosse auf verschiedene Ziele, je 150 % Fernkampfschaden' },
  { id: 'riss', n: 'Leerenriss', ic: '✺', cd: 18, k: 'magie', t: '300 % Magieschaden in einer Fläche' },
  { id: 'schild', n: 'Lichtschild', ic: '✚', cd: 30, k: 'def', t: 'Schild über 30 % der max. LP für 10 s (automatisch unter 60 % LP)' },
];

// Forschung
const RESEARCH = [
  { id: 'klinge', kat: 'Kampf', n: 'Klingenschliff', d: '+4 % Nahkampfschaden', max: 25, eff: { dmgMelee: 4 }, c: { splitter: [25, 1.42, 0], essenz: [3, 1.35, 5] }, z: [40, 1.27] },
  { id: 'sehne', kat: 'Kampf', n: 'Sehnenspannung', d: '+4 % Fernkampfschaden', max: 25, eff: { dmgRanged: 4 }, c: { splitter: [25, 1.42, 0], essenz: [3, 1.35, 5] }, z: [40, 1.27] },
  { id: 'fokus', kat: 'Kampf', n: 'Leerenfokus', d: '+4 % Magieschaden', max: 25, eff: { dmgMagic: 4 }, c: { splitter: [25, 1.42, 0], essenz: [3, 1.35, 5] }, z: [40, 1.27] },
  { id: 'praezision', kat: 'Kampf', n: 'Präzision', d: '+0,5 % Kritische Trefferchance', max: 20, eff: { crit: 0.5 }, c: { splitter: [60, 1.45, 0], essenz: [5, 1.4, 3] }, z: [90, 1.3] },
  { id: 'wucht', kat: 'Kampf', n: 'Wucht', d: '+3 % Kritischer Schaden', max: 20, eff: { critdmg: 3 }, c: { splitter: [60, 1.45, 0], essenz: [5, 1.4, 3] }, z: [90, 1.3] },
  { id: 'hand', kat: 'Kampf', n: 'Schnelle Hand', d: '+1 % Tempo', max: 25, eff: { haste: 1 }, c: { splitter: [80, 1.45, 0], essenz: [6, 1.4, 2], sonne: [1, 1.35, 10] }, z: [120, 1.3] },
  { id: 'waffenmeister', kat: 'Kampf', n: 'Waffenmeister', d: '+5 % Fertigkeits-EP', max: 20, eff: { skillXp: 5 }, c: { splitter: [100, 1.45, 0], essenz: [8, 1.4, 2] }, z: [150, 1.3] },
  { id: 'haut', kat: 'Verteidigung', n: 'Gehärtete Haut', d: '+4 % Rüstung', max: 25, eff: { armorPct: 4 }, c: { splitter: [30, 1.42, 0], essenz: [3, 1.35, 5] }, z: [45, 1.27] },
  { id: 'lebenskraft', kat: 'Verteidigung', n: 'Lebenskraft', d: '+4 % Lebenspunkte', max: 25, eff: { hpPct: 4 }, c: { splitter: [30, 1.42, 0], essenz: [3, 1.35, 5] }, z: [45, 1.27] },
  { id: 'regeneration', kat: 'Verteidigung', n: 'Regeneration', d: '+0,1 % LP pro Sekunde', max: 15, eff: { regen: 0.1 }, c: { splitter: [70, 1.48, 0], essenz: [6, 1.4, 3] }, z: [100, 1.32] },
  { id: 'reflexe', kat: 'Verteidigung', n: 'Reflexe', d: '+0,4 % Ausweichen', max: 20, eff: { dodge: 0.4 }, c: { splitter: [70, 1.45, 0], essenz: [6, 1.4, 3] }, z: [100, 1.3] },
  { id: 'schildwall', kat: 'Verteidigung', n: 'Schildwall', d: '+0,5 % Blocken (mit Schild)', max: 20, eff: { block: 0.5 }, c: { splitter: [70, 1.45, 0], essenz: [6, 1.4, 3] }, z: [100, 1.3] },
  { id: 'glueck', kat: 'Beute', n: 'Glücksfund', d: '+3 % Dropchance', max: 25, eff: { luck: 3 }, c: { splitter: [50, 1.45, 0], essenz: [5, 1.4, 3] }, z: [80, 1.3] },
  { id: 'seltenheit', kat: 'Beute', n: 'Seltenheitsgespür', d: '+2 % Seltenheitsglück', max: 25, eff: { rarLuck: 2 }, c: { splitter: [90, 1.48, 0], essenz: [8, 1.42, 1], sonne: [1, 1.35, 8] }, z: [150, 1.32] },
  { id: 'sockel', kat: 'Beute', n: 'Sockelkunde', d: '+3 % Chance auf einen Extra-Sockel', max: 15, eff: { sockelChance: 3 }, c: { splitter: [120, 1.5, 0], essenz: [10, 1.42, 0], sonne: [1, 1.4, 5] }, z: [180, 1.33] },
  { id: 'juwelen', kat: 'Beute', n: 'Juwelenblick', d: '+4 % Chance auf Edelsteine & Rollen', max: 20, eff: { gemChance: 4 }, c: { splitter: [100, 1.48, 0], essenz: [8, 1.42, 0] }, z: [150, 1.3] },
  { id: 'sammler', kat: 'Beute', n: 'Splittersammler', d: '+5 % Ressourcen', max: 25, eff: { resPct: 5 }, c: { splitter: [40, 1.45, 0], essenz: [4, 1.4, 4] }, z: [60, 1.28] },
  { id: 'lehre', kat: 'Beute', n: 'Lehre der Front', d: '+3 % Erfahrung', max: 25, eff: { xp: 3 }, c: { splitter: [40, 1.45, 0], essenz: [4, 1.4, 4] }, z: [60, 1.28] },
  { id: 'zerleger', kat: 'Beute', n: 'Zerlegekunst', d: '+6 % Ressourcen beim Zerlegen', max: 20, eff: { salvPct: 6 }, c: { splitter: [60, 1.45, 0], essenz: [5, 1.4, 3] }, z: [80, 1.3] },
  { id: 'taschen', kat: 'Beute', n: 'Größere Taschen', d: '+5 Taschenplätze', max: 20, eff: { bag: 5 }, c: { splitter: [80, 1.5, 0], essenz: [6, 1.45, 2] }, z: [120, 1.32] },
  { id: 'elite', kat: 'Front', n: 'Champion-Jäger', d: '+4 % Schaden gegen Champions & Helden', max: 20, eff: { vsChamp: 4 }, c: { splitter: [80, 1.45, 0], sonne: [1, 1.38, 0] }, z: [120, 1.3] },
  { id: 'bossjaeger', kat: 'Front', n: 'Fürstenjäger', d: '+4 % Schaden gegen Bosse & Urtümer', max: 20, eff: { vsBoss: 4 }, c: { splitter: [120, 1.45, 0], sonne: [2, 1.38, 0], urkern: [1, 1.35, 6] }, z: [150, 1.3] },
  { id: 'erholStark', kat: 'Dorf', n: 'Erholsamer Schlaf', d: '+10 % stärkere Erholung (je Stunde und höchstens)', max: 20, eff: { erholStark: 10 }, c: { holz: [40, 1.45, 0], splitter: [60, 1.45, 0], essenz: [4, 1.4, 3] }, z: [120, 1.3] },
  { id: 'erholLang', kat: 'Dorf', n: 'Lange Nachwirkung', d: '+0,5 Stunden Erholungsdauer', max: 12, eff: { erholLang: 0.5 }, c: { stein: [40, 1.45, 0], splitter: [80, 1.45, 0], essenz: [5, 1.4, 2] }, z: [150, 1.32] },
  { id: 'arbeit', kat: 'Dorf', n: 'Fleißige Hände', d: '+3 % Arbeitstempo im Dorf', max: 25, eff: { dorfTempo: 3 }, c: { holz: [30, 1.45, 0], stein: [30, 1.45, 0], splitter: [50, 1.45, 0] }, z: [90, 1.28] },
  { id: 'dorfEp', kat: 'Dorf', n: 'Meister und Lehrling', d: '+5 % Bewohner-EP', max: 20, eff: { dorfEp: 5 }, c: { holz: [30, 1.45, 0], splitter: [50, 1.45, 0], essenz: [3, 1.4, 4] }, z: [90, 1.28] },
  { id: 'titanjaeger', kat: 'Front', n: 'Titanenjäger', d: '+6 % Schaden gegen Titanen', max: 20, eff: { vsTitan: 6 }, c: { splitter: [150, 1.45, 0], essenz: [10, 1.4, 0], urkern: [1, 1.35, 3] }, z: [180, 1.3] },
];
