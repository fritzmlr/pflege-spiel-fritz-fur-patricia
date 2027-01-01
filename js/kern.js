/* Kern: Hilfen, Spielstand, Werte, Level, Ereignisse */
const $ = (s, w = document) => w.querySelector(s);
const klemm = (x, a, b) => Math.max(a, Math.min(b, x));
const zufall = (a, b) => a + Math.random() * (b - a);
const wahl = l => l[Math.floor(Math.random() * l.length)];
const lerp = (a, b, t) => a + (b - a) * t;
const warte = ms => new Promise(r => setTimeout(r, ms));
const sicher = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function el(html) { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; }
const heute = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const tagMonat = (d = new Date()) => `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.`;
const istNacht = () => { const h = new Date().getHours(); return h >= 20 || h < 6; };
const RUHIG = matchMedia('(prefers-reduced-motion: reduce)').matches;

const WERTE = { hunger: 'Hunger', durst: 'Durst', sauber: 'Sauberkeit', energie: 'Energie', spass: 'Spaß', gesund: 'Gesundheit' };
const KUECHE = [...INHALT.essen, ...INHALT.trinken], essenVon = id => KUECHE.find(e => e.id === id);
const medizinVon = id => INHALT.medizin.find(e => e.id === id);
const kleidVon = id => INHALT.kleidung.find(e => e.id === id);
const tapeteVon = id => INHALT.tapeten.find(e => e.id === id);

/* ---------- Spielstand ---------- */
const SCHLUESSEL = 'pet-fritz-1';
function neuerStand() {
  return {
    v: 1, start: Date.now(), zuletzt: Date.now(), intro: false,
    w: { hunger: 62, durst: 66, sauber: 70, energie: 80, spass: 60, gesund: 95 },
    muenzen: 60, xp: 0, level: 1,
    vorrat: { pfannkuchen: 2, muesli: 2, apfel: 1 }, medizin: { tee: 1 },
    besitz: INHALT.kleidung.filter(k => !k.preis && !k.medaillen).map(k => k.id).concat('t-standard'),
    outfit: { ...INHALT.startOutfit },
    tapete: {}, album: {}, zaehler: {}, rekord: {}, sterne: {},
    tag: null, besuche: 0, nachricht: 0, kapitel: 0, kapitelBasis: {}, briefGelesen: false,
    zielDa: null, schlafZeit: 0, schlaeft: false, krank: false, beleidigt: 0, socken: 0, hund: null, funde: {}, belohnt: {}, koennen: {}, form: {}, kunst: {}, bestzug: {}, feste: {}, haufen: null, umbau: 1, altRekord: {}, altHinweis: false,
    opt: { stimme: true, ton: true, musik: true, stumm: false },
  };
}
let Z = neuerStand(), speicherGeht = true;
function mische(a, b) { // fehlende Felder aus neuen Versionen ergänzen
  for (const k in a) if (b[k] === undefined) b[k] = a[k];
    else if (k === 'vorrat' || k === 'medizin') continue; // Aufgegessenes kommt beim Laden nicht zurück
    else if (a[k] && typeof a[k] === 'object' && !Array.isArray(a[k]) && b[k] && typeof b[k] === 'object') mische(a[k], b[k]);
  return b;
}
/* „Höher springen“ ist seit Version 12 viel schwerer. Ein hoher Rekord von davor wird einmal umgerechnet, damit er wieder zu schlagen ist.
   Der alte Wert bleibt in altRekord und wird weiter angezeigt. Medaillen bleiben sowieso. */
function umbauen(r) {
  if (r.umbau) return r; r.umbau = 1; const a = (r.rekord || {}).springen || 0, f = (r.form || {}).springen || 0;
  if (a > 300 && f < a * .6) { r.altRekord = { ...r.altRekord, springen: a }; r.altHinweis = true; r.rekord.springen = Math.min(a, Math.max(Math.round(300 + (a - 300) * .2), Math.ceil(f))); } return r;
}
const Speicher = {
  laden() {
    for (const k of [SCHLUESSEL, SCHLUESSEL + '-b']) {
      try { const r = JSON.parse(localStorage.getItem(k)); if (r && r.v === 1 && r.w) { Z = mische(neuerStand(), umbauen(r)); if (!Z.zaehler.umziehen && Z.outfit.oben === 'o-hoodie-blau') Z.outfit.oben = INHALT.startOutfit.oben; /* altes Startoutfit, nie umgezogen */ for (const k of INHALT.kleidung) if (!k.preis && !k.medaillen && !Z.besitz.includes(k.id)) Z.besitz.push(k.id); return true; } } catch (e) { speicherGeht = speicherGeht && e instanceof SyntaxError; }
    }
    return false;
  },
  n: 0,
  sichern() {
    Z.zuletzt = Date.now();
    try { const s = JSON.stringify(Z); localStorage.setItem(SCHLUESSEL, s); if (this.n++ % 20 === 0) localStorage.setItem(SCHLUESSEL + '-b', s); speicherGeht = true; } catch (e) { speicherGeht = false; }
  },
  bald() { clearTimeout(this.t); this.t = setTimeout(() => this.sichern(), 400); },
  code() { return btoa(unescape(encodeURIComponent(JSON.stringify(Z)))); },
  ausCode(c) { const r = JSON.parse(decodeURIComponent(escape(atob(c.trim())))); if (r.v !== 1 || !r.w || typeof r.level !== 'number') throw 0; Z = mische(neuerStand(), umbauen(r)); this.sichern(); },
};

/* ---------- Werte in Echtzeit ---------- */
const SINKT = ['hunger', 'durst', 'sauber', 'energie', 'spass'];
const BODEN = 12; // tiefer fällt nie etwas
function plus(wert, n) {
  const unten = n < 0 ? Math.min(BODEN, Z.w[wert]) : 0;
  Z.w[wert] = klemm(Z.w[wert] + n, unten, 100);
}
function zeitVergeht(sek, offline) {
  // In Schritten von höchstens 10 Minuten, damit "hungrig" erst ab dem Moment zählt, in dem er es wirklich ist
  let rest = klemm(sek, 0, 86400 * 60); const E = INHALT.werte;
  while (rest > 0) {
    const s = Math.min(rest, 600), h = s / 3600; rest -= s;
    for (const k of SINKT) if (!(Z.schlaeft && k === 'energie')) plus(k, -E[k] * h * (Z.schlaeft ? E.imSchlaf : 1));
    if (Z.schlaeft) plus('energie', offline ? h * 100 / E.schlafVoll : s / 60 * 100 / E.schlafOffen);
    const schlecht = (Z.w.hunger < 20) + (Z.w.durst < 20) + (Z.w.sauber < 20);
    plus('gesund', schlecht ? -1.2 * schlecht * h : 2 * h);
  }
  if (Z.w.gesund < 35) Z.krank = true;
  if (Z.krank && Z.w.gesund >= 65) Z.krank = false;
}
function reicht(w) { // Zeitangabe beim Antippen eines Werts
  const E = INHALT.werte, st = h => h < .75 ? 'weniger als einer Stunde' : h < 1.5 ? 'etwa einer Stunde' : `etwa ${Math.round(h)} Stunden`;
  if (w === 'gesund') return ''; if (w === 'energie' && Z.schlaeft) return Z.w.energie >= 99 ? ' Ausgeschlafen.' : ` Ausgeschlafen in ${st((100 - Z.w.energie) / 100 * E.schlafVoll)}, auch wenn das Spiel zu ist.`;
  const f = Z.w[w] - 25; return f <= 0 ? '' : ` Wird knapp in ${st(f / E[w] / (Z.schlaeft ? E.imSchlaf : 1))}.`;
}
function stimmung() {
  if (Z.schlaeft) return 'schlaeft';
  if (Z.krank) return 'krank';
  if (Z.beleidigt > Date.now()) return 'beleidigt';
  const w = Z.w, l = [['hungrig', w.hunger, 32], ['durstig', w.durst, 32], ['muede', w.energie, 25], ['dreckig', w.sauber, 30], ['traurig', w.spass, 26]]
    .filter(x => x[1] < x[2]).sort((a, b) => a[1] / a[2] - b[1] / b[2]);
  return l.length ? l[0][0] : 'gluecklich';
}

/* ---------- Münzen, Erfahrung, Ereignisse ---------- */
const xpFuer = l => 80 + 66 * (l - 1), MAX_LEVEL = 50;
function muenzen(n) { Z.muenzen = Math.max(0, Z.muenzen + Math.round(n)); Speicher.bald(); HUD.neu(); if (n > 0) HUD.huepf('#muenzen'); }
function xp(n) {
  if (Z.level >= MAX_LEVEL) return;
  Z.xp += Math.round(n);
  while (Z.level < MAX_LEVEL && Z.xp >= xpFuer(Z.level)) { Z.xp -= xpFuer(Z.level); Z.level++; levelAuf.push(Z.level); }
  if (Z.level >= MAX_LEVEL) Z.xp = 0;
  HUD.neu(); Speicher.bald();
}
const levelAuf = [];
function freiAb(l) {
  const r = [];
  KUECHE.forEach(x => x.ab === l && r.push(['essen', x]));
  INHALT.medizin.forEach(x => x.ab === l && r.push(['medizin', x]));
  INHALT.kleidung.forEach(x => x.ab === l && r.push(['kleid', x]));
  INHALT.tapeten.forEach(x => x.ab === l && r.push(['tapete', x]));
  Object.entries(INHALT.spiele).forEach(([id, x]) => x.ab === l && r.push(['spiel', { ...x, id }]));
  return r;
}
function ereignis(name, n = 1) {
  Z.zaehler[name] = (Z.zaehler[name] || 0) + n;
  if (Z.tag) for (const a of Z.tag.aufgaben) if (a.e === name && a.stand < a.n) {
    a.stand = Math.min(a.n, a.stand + n);
    if (a.stand >= a.n) { HUD.toast('Aufgabe geschafft: ' + a.text, 'haken'); }
  }
  momentePruefen(); HUD.punkte(); Speicher.bald();
}
const zahl = n => Z.zaehler[n] || 0;

/* ---------- Tagesaufgaben: jeden Tag eine zum Pflegen, eine zum Spielen und zwei auf Können ----------
   [Ereignis, Anzahl je Stufe (Level 1, 5, 10, 16, 24), Text mit {n}, ab Level, Bedingung] */
const STUFE = () => [5, 10, 16, 24].filter(l => Z.level >= l).length;
const PFLEGE = [
  ['fuettern', [3, 4, 4, 5, 5], 'Füttere Fritz {n}x'], ['liebling', [2, 3, 3, 4, 4], 'Gib ihm {n}x Lieblingsessen'], ['waschen', [1, 1, 2, 2, 2], 'Mach einen dreckigen Fritz {n}x blitzsauber'],
  ['trinken', [2, 3, 3, 4, 4], 'Gib Fritz {n}x etwas zu trinken'],
  ['kraulen', [12, 18, 25, 30, 40], 'Kraul Fritz {n}x'], ['sternekueche', [1, 2, 2, 3, 3], 'Koch {n}x perfekt (drei Treffer)'], ['p:ball', [6, 9, 12, 15, 20], 'Halt den Ball {n}x am Stück oben'],
  ['fund', [1, 2, 3, 3, 4], 'Finde {n} Dinge an euren Orten', 1, () => Z.kapitel > 0],
];
const SPIELEN = [
  ['spiel', [4, 6, 8, 9, 10], 'Spiel {n} Minispiele'], ['verschieden', [3, 4, 5, 6, 7], 'Spiel {n} verschiedene Minispiele'], ['spielgeld', [40, 70, 100, 130, 160], 'Verdien {n} Münzen in Minispielen'],
  ['ballen', [3, 5, 8, 11, 14], 'Press {n} Baumwollballen'], ['memory', [1, 2, 2, 3, 3], 'Gewinn {n}x Memory'], ['lied', [1, 1, 2, 2, 3], 'Spiel {n}x ein Lied mit mindestens 2 Sternen', 4], ['duell', [1, 1, 1, 1, 1], 'Gewinn das Duell gegen Fritz'],
];
function koennen(id) { // Ziel richtet sich nach ihren letzten Runden, damit es immer knapp machbar ist
  const z = MEDAILLEN.ziele[id], r = Z.form[id] || Math.min(Z.rekord[id] || 0, z[1]), schritt = { haufen: 50, traktor: 50, springen: 10, rad: 25, gym: 5, fangen: 5 }[id] || 1;
  let n = Math.max(z[0] * (STUFE() > 1 ? 1 : .7), Math.min(r * zufall(.9, 1.15), z[3])); if (id === 'klavier') n = Math.min(n, 95);
  n = Math.max(schritt, Math.round(n / schritt) * schritt); return { e: 'p:' + id, n, text: `${INHALT.spiele[id].name}: ${n}${MEDAILLEN.einheit(id)} in einer Runde`, lohn: INHALT.geld.koennen };
}
function neuerTag() {
  if (Z.tag && Z.tag.datum === heute()) return false;
  Z.tag = { datum: heute(), geschenk: false, bonus: false, orte: {}, gespielt: {}, aufgaben: [] }; const duell = Duell.heute(), s = STUFE();
  const eine = (l, lohn) => { const a = wahl(l.filter(a => (a[3] || 1) <= Z.level && (!a[4] || a[4]()))), n = a[0] === 'fund' ? Math.min(Z.kapitel, a[1][s]) : a[1][s]; return { e: a[0], n, text: a[2].replace('{n}', n).replace('1 Dinge', '1 Ding'), lohn }; };
  const ids = Object.keys(INHALT.spiele).filter(id => INHALT.spiele[id].ab <= Z.level && id !== 'memory' && id !== duell.id).sort(() => Math.random() - .5).slice(0, 2);
  Z.tag.aufgaben = [eine(PFLEGE, INHALT.geld.pflege), eine(SPIELEN, INHALT.geld.spielen), ...ids.map(koennen)].map(a => ({ ...a, stand: 0, geholt: false }));
  Z.besuche++; Z.socken = klemm(Z.socken + 1 + Math.floor(Math.random() * 2), 0, 3);
  Speicher.sichern(); return true;
}
function inEinerRunde(id, p) { // Aufgaben wie "45 Punkte in einer Runde"
  if (Z.tag) for (const a of Z.tag.aufgaben) if (a.e === 'p:' + id && a.stand < a.n && p > a.stand) { a.stand = Math.min(a.n, Math.floor(p)); if (a.stand >= a.n) HUD.toast('Aufgabe geschafft: ' + a.text, 'haken'); }
}

/* ---------- Momente (Erfolge im Album) ---------- */
const MOMENTE = [
  ['m-wuff', 'Erstes Wuff', 'Fritz angetippt', () => zahl('wuff') >= 1],
  ['m-recht', 'Immer recht', 'Einen Rage-Bait gewonnen', () => zahl('ragebait') >= 1],
  ['m-recht2', 'Unantastbar', '25 Rage-Baits gewonnen', () => zahl('ragebait') >= 25],
  ['m-kraul', 'Kraulprofi', '100x gekrault', () => zahl('kraulen') >= 100],
  ['m-koch', 'Er hat geholfen', '10x gekocht', () => zahl('kochen') >= 10],
  ['m-brand', 'Rauchmelder', 'Etwas anbrennen lassen', () => zahl('angebrannt') >= 1],
  ['m-sauber', 'Frisch wie nie', '20x gewaschen', () => zahl('waschen') >= 20],
  ['m-socke', 'Sockenjägerin', '30 Socken gefunden', () => zahl('socke') >= 30],
  ['m-spiel', 'Spielkind', '50 Minispiele gespielt', () => zahl('spiel') >= 50],
  ['m-spiel2', 'Legende', '250 Minispiele gespielt', () => zahl('spiel') >= 250],
  ['m-ballen', 'Ballenkönigin', '30 Baumwollballen gepresst', () => zahl('ballen') >= 30],
  ['m-tag7', 'Eine Woche wir', 'An 7 Tagen da gewesen', () => Z.besuche >= 7],
  ['m-tag30', 'Ein Monat wir', 'An 30 Tagen da gewesen', () => Z.besuche >= 30],
  ['m-hund', 'Familienzuwachs', 'Der Hund ist eingezogen', () => !!Z.hund],
  ['m-gold', 'Goldrausch', '5 goldene Pfannkuchen erwischt', () => zahl('goldfang') >= 5],
  ['m-brief', 'Post von Fritz', 'Den Brief gelesen', () => Z.briefGelesen],
];
function insAlbum(id, name) {
  if (Z.album[id]) return false;
  Z.album[id] = Date.now(); HUD.toast('Neu im Album: ' + name, 'album'); HUD.punkte(); Speicher.bald(); return true;
}
function momentePruefen() { for (const m of MOMENTE) if (!Z.album[m[0]] && m[3]()) { insAlbum(m[0], m[1]); Z.muenzen += 20; xp(15); } }
