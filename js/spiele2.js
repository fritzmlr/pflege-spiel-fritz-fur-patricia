/* Neue Spiele (Turm, Naschhaufen), Medaillen, Duell des Tages, Zufallsspiel, Mitbringsel */

/* ---------- Medaillen: vier Stufen je Spiel ---------- */
const MEDAILLEN = {
  namen: ['Bronze', 'Silber', 'Gold', 'Diamant'], farben: [['#d08a4e', '#a4622c'], ['#cfd8ea', '#94a2c0'], ['#ffd25e', '#d99f25'], ['#8fe3f5', '#3fa6cf']], lohn: INHALT.geld.medaillen,
  ziele: { fangen: [120, 300, 550, 850], springen: [150, 320, 520, 750], traktor: [400, 1000, 2000, 3200], memory: [3, 10, 25, 50], turm: [15, 32, 55, 85], haufen: [400, 1000, 2000, 3000], klavier: [50, 75, 92, 100], elfmeter: [6, 16, 32, 50], rad: [150, 700, 2200, 4500], gym: [50, 100, 150, 200] },
  einheit: id => id === 'memory' ? ' Siege' : SPIEL[id].einheit || (id === 'turm' ? ' Etagen' : ' Punkte'),
  wert: id => id === 'memory' ? zahl('memory') : Z.rekord[id] || 0,
  stufe: id => [4, 3, 2, 1].find(i => Z.album[`md-${id}-${i}`]) || 0,
  summe() { return Object.keys(this.ziele).reduce((s, id) => s + this.stufe(id), 0); },
  bild(i, g = 64) { const [f, d] = this.farben[i - 1]; return `<svg viewBox="0 0 64 64" width="${g}" height="${g}" aria-hidden="true"><path d="M18 2H30L36 26H26ZM46 2H34L28 26H38Z" fill="#3768d8"/><path d="M18 2H24L31 26H26Z" fill="#274fae"/><circle cx="32" cy="41" r="21" fill="${d}"/><circle cx="32" cy="39" r="20" fill="${f}"/><circle cx="32" cy="39" r="15" fill="none" stroke="${d}" stroke-width="2.5"/>${HERZ(32, 40, .8, i === 4 ? '#fff' : d)}</svg>`; },
  pruefen(id) { // nach jeder Runde: neue Stufen vergeben, Text für das Ergebnis liefern
    const Zi = this.ziele[id], w = this.wert(id); let neu = 0, geld = 0;
    Zi.forEach((z, i) => { if (w >= z && !Z.album[`md-${id}-${i + 1}`]) { Z.album[`md-${id}-${i + 1}`] = Date.now(); neu = i + 1; geld += this.lohn[i]; ereignis('medaille'); } });
    if (geld) { Z.muenzen += geld; xp(20 * neu); }
    const st = this.stufe(id), n = Zi[st]; let h = neu ? `<div class="mneu">${this.bild(neu, 72)}<b>${this.namen[neu - 1]}<br><small>+${geld} Münzen</small></b></div>` : '';
    if (n) { const v = Zi[st - 1] || 0; h += `<div class="mziel"><div class="balken"><i style="width:${klemm((w - v) / (n - v) * 100, 3, 100)}%"></i></div><small>Noch ${Math.max(1, Math.ceil(n - w))}${this.einheit(id)} bis ${this.namen[st]}</small></div>`; }
    return { html: h, neu };
  },
  async preise() { // Kleidung, die es nur für Medaillen gibt
    for (const k of INHALT.kleidung) if (k.medaillen && this.summe() >= k.medaillen && !Z.besitz.includes(k.id)) {
      Z.besitz.push(k.id); insAlbum('k-' + k.id, k.name); Speicher.sichern(); Ton.fx.level(); FX.konfetti();
      const w = await Meldung.zeig({ bild: `<div style="width:130px">${kleidBild(k)}</div>`, titel: sicher(k.name), text: `Gibt es nicht zu kaufen. Verdient mit ${k.medaillen} Medaillen.`, knoepfe: [['an', 'Anziehen'], ['ok', 'Später', 'hell']] });
      if (w === 'an' && Z.outfit[k.teil] !== k.id) Schrank.trage(k.id, true); if (Raum.id === 'schrank') Raum.schale();
    }
  },
};
MOMENTE.push(['m-med', 'Medaillenjägerin', '10 Medaillen gesammelt', () => MEDAILLEN.summe() >= 10], ['m-diamant', 'Funkelt wie du', 'Eine Diamantmedaille geholt', () => Object.keys(MEDAILLEN.ziele).some(id => MEDAILLEN.stufe(id) === 4)],
  ['m-duell', 'Große Klappe, nichts dahinter', '10 Duelle gegen Fritz gewonnen', () => zahl('duell') >= 10], ['m-haufen', 'Aus Essen wird Fritz', 'Im Naschhaufen einen Fritz gebaut', () => zahl('haufenfritz') >= 1]);

/* ---------- Kunststücke: je Spiel fünf kleine Ziele nacheinander, immer eins davon aktiv ----------
   [Text, Zähler aus der Runde, Anzahl] */
const KUNST = {
  liste: {
    fangen: [['Fang 15 am Stück', 'serie', 15], ['Fang eine ganze Essensfigur', 'figur', 1], ['Fang 2 goldene Pfannkuchen', 'gold', 2], ['150 Punkte ohne Topf', 'heil', 150], ['Fang 60 am Stück', 'serie', 60]],
    springen: [['Triff 4 Federn', 'feder', 4], ['Sammel 5 Münzen', 'muenze', 5], ['Spring auf eine Ente', 'ente', 1], ['200 m ohne Fehler', 'heil', 200], ['Spring auf 4 Enten', 'ente', 4]],
    traktor: [['Press 3 Ballen', 'ballen', 3], ['Folg einer Goldspur', 'goldspur', 1], ['Fahr 4x knapp vorbei', 'knapp', 4], ['500 Punkte ohne Unfall', 'heil', 500], ['Folg 3 Goldspuren', 'goldspur', 3]],
    memory: [['Finde 3 Paare am Stück', 'reihe', 3], ['Leicht mit höchstens 11 Zügen', 'z6', 989], ['Gewinn gegen frechen Fritz', 'frech', 1], ['Mittel mit höchstens 15 Zügen', 'z8', 985], ['Schwer mit höchstens 24 Zügen', 'z12', 976]],
    turm: [['3x perfekt am Stück', 'perfekt', 3], ['15 Etagen ohne Fehler', 'heil', 15], ['6x perfekt am Stück', 'perfekt', 6], ['35 Etagen ohne Fehler', 'heil', 35], ['12x perfekt am Stück', 'perfekt', 12]],
    haufen: [['Schaff eine 3er-Kette', 'kette', 3], ['Bau eine Suppe', 'groesse', 5], ['600 Punkte ohne Niesen', 'leise', 600], ['Schaff eine 5er-Kette', 'kette', 5], ['Bau einen Pfannkuchen', 'groesse', 9]],
    klavier: [['Triff 20 Noten am Stück', 'serie', 20], ['80 % bei „Ode an die Freude“', 'pode', 80], ['Triff 45 Noten am Stück', 'serie', 45], ['90 % beim Boogie', 'pboogie', 90], ['85 % bei „Für Elise“', 'pelise', 85]],
    elfmeter: [['Triff 3x in Folge', 'lauf', 3], ['Schieß 3 Traumtore', 'traum', 3], ['Triff mit dem goldenen Ball', 'goldtor', 1], ['Triff 8x in Folge', 'lauf', 8], ['Schieß 7 Traumtore', 'traum', 7]],
    rad: [['Sammel 12 Pfannkuchen', 'kuchen', 12], ['Mach 5 Saltos', 'salto', 5], ['Fahr über 2 Rampen', 'rampe', 2], ['250 km ohne Unfall', 'heil', 250], ['600 km ohne Unfall', 'heil', 600]],
    gym: [['2x perfekt am Stück', 'perfekt', 2], ['Schaff 20 Tipps im Endspurt', 'pump', 20], ['50 kg ohne Fehler', 'heil', 50], ['5x perfekt am Stück', 'perfekt', 5], ['110 kg ohne Fehler', 'heil', 110]],
  },
  akt(id) { return this.liste[id] && this.liste[id][Z.kunst[id] || 0]; },
  summe: () => Object.values(Z.kunst).reduce((s, x) => s + x, 0),
  zeig(g) { const a = this.akt(g.id), e = $('#kunst'); if (!a || !e || g.frei) return; e.innerHTML = `<b>Kunststück</b> ${a[0]}`; e.dataset.s = g.id; e.className = 'da'; setTimeout(() => { if (Spiele.g === g && !g.kunst) e.className = ''; }, 3600); },
  pruef(g) {
    const a = this.akt(g.id); if (!a || g.kunst || g.frei || !((g.st[a[1]] || 0) >= a[2])) return; // höchstens eins je Runde
    g.kunst = a[0]; Z.kunst[g.id] = (Z.kunst[g.id] || 0) + 1; Z.muenzen += INHALT.geld.kunststueck; xp(15); ereignis('kunst'); Ton.fx.selten(); const e = $('#kunst'); if (e) { e.innerHTML = `<b>Geschafft!</b> ${a[0]} <b>+${INHALT.geld.kunststueck}</b>`; e.className = 'da gut'; setTimeout(() => { if (Spiele.g === g) e.className = ''; }, 2600); }
  },
  zeile(g) { if (g.frei) return ''; const a = this.akt(g.id), n = this.liste[g.id].length, z = Z.kunst[g.id] || 0; return (g.kunst ? `<p class="kzeile gut">Kunststück geschafft, +${INHALT.geld.kunststueck} Münzen</p>` : '') + (a ? `<p class="kzeile">Kunststück ${z + 1} von ${n}: <b>${a[0]}</b></p>` : g.kunst ? '<p class="kzeile">Das waren alle Kunststücke hier. Wow.</p>' : ''); },
};
MOMENTE.push(['m-kunst', 'Zirkusreif', '10 Kunststücke geschafft', () => KUNST.summe() >= 10], ['m-kunst2', 'Kann einfach alles', 'Alle 50 Kunststücke geschafft', () => KUNST.summe() >= 50]);

/* ---------- Duell des Tages: Fritz legt vor ---------- */
const Duell = {
  heute() {
    if (Z.tag.duell) return Z.tag.duell;
    const l = Object.keys(INHALT.spiele).filter(id => INHALT.spiele[id].ab <= Z.level && !['memory', 'haufen'].includes(id) && id !== Z.duellZuletzt), id = wahl(l), b = MEDAILLEN.ziele[id][0], r = Z.form[id] || Math.min(Z.rekord[id] || 0, MEDAILLEN.ziele[id][1]) * .85;
    let ziel = Math.round(Math.max(b * .7, r * zufall(.95, 1.2))); // etwas besser als ihre letzten Runden if (id === 'klavier') ziel = Math.min(90, ziel);
    Z.duellZuletzt = id; return Z.tag.duell = { id, ziel, text: Math.floor(Math.random() * INHALT.duell.length), geschafft: false };
  },
  punkte(d = this.heute()) { return d.ziel + (SPIEL[d.id].einheit || ''); },
  text() { const d = this.heute(); return sicher(INHALT.duell[d.text % INHALT.duell.length].replace('{x}', this.punkte(d)).replace('{spiel}', INHALT.spiele[d.id].name)); },
  zeile() { const d = this.heute(); return `<div class="zeile ${d.geschafft ? 'fertig' : ''}"><div style="flex:none;width:48px">${fritzSVG({ nurKopf: 1, mimik: d.geschafft ? 'beleidigt' : 'frech' })}</div><div><b>${d.geschafft ? 'Duell gewonnen' : 'Duell: ' + INHALT.spiele[d.id].name}</b><p>${d.geschafft ? 'Er redet nicht darüber.' : `Hol mehr als ${this.punkte(d)}`}</p></div>${d.geschafft ? `<span style="width:26px;color:var(--gruen)">${SYM.haken}</span>` : '<button class="knopf gelb klein" data-a="duell">Los</button>'}</div>`; },
  async start() {
    const d = this.heute(); if (d.geschafft) { Fritz.zeig('beleidigt', 2000); return Blase.sag('Heute war die Sonne in meinen Augen. Morgen wieder.', 3000); }
    const w = await Meldung.zeig({ bild: `<div style="width:130px">${fritzSVG({ nurKopf: 1, mimik: 'frech' })}</div>`, titel: 'Duell gegen Fritz', text: `„${this.text()}“`, knoepfe: [['ok', 'Annehmen'], ['nein', 'Später', 'hell']] });
    if (w === 'ok') { if (Blatt.offen()) Blatt.zu(); Spiele.start(d.id); }
  },
  gewonnen(id, p) { const d = this.heute(); if (d.id !== id || d.geschafft || p <= d.ziel) return ''; d.geschafft = true; Z.muenzen += INHALT.geld.duell; xp(30); ereignis('duell'); return `<div class="mneu duell"><b>Fritz geschlagen<br><small>+${INHALT.geld.duell} Münzen</small></b></div>`; },
};
AKTION.duell = () => Duell.start();
AKTION.zufallsspiel = () => { const l = Object.keys(INHALT.spiele).filter(id => INHALT.spiele[id].ab <= Z.level && id !== Z.zufallZuletzt).sort((a, b) => zahl(a) - zahl(b)); const id = Math.random() < .5 ? wahl(l.slice(0, Math.ceil(l.length / 2))) : wahl(l); Z.zufallZuletzt = id; Spiele.bonus = 5; Spiele.start(id); };

/* ---------- Mitbringsel: Was Fritz gemacht hat, während sie weg war ---------- */
const Unterwegs = {
  async pruef(weg) {
    if (weg < 10800 || Z.schlaeft || Z.krank || !Z.intro || (Z.tag.unterwegs || 0) >= 3 || !Leben.frei()) return;
    Z.tag.unterwegs = (Z.tag.unterwegs || 0) + 1; const l = INHALT.unterwegs; if (!Z.reihe || Z.reihe.length === 0 || Z.reihe.some(i => i >= l.length)) Z.reihe = l.map((_, i) => i).sort(() => Math.random() - .5);
    const u = l[Z.reihe.pop()]; let text; if (u.essen) { Z.vorrat[u.essen] = (Z.vorrat[u.essen] || 0) + 1; text = `In der Küche: ${essenVon(u.essen).name}.`; } else { const n = Math.round(zufall(8, 18)); Z.muenzen += n; text = `Plus ${n} Münzen.`; }
    HUD.neu(); Speicher.sichern(); if (Raum.id === 'kueche') Raum.schale(); Ton.fx.gut();
    await Meldung.zeig({ bild: ding(u.essen || u.bild, 100), titel: 'Während du weg warst', text: `${sicher(u.text)}<br><b>${text}</b>`, knoepfe: [['ok', 'Danke, Maus']] }); FX.herzen(4);
  },
  traum() { if (Math.random() < .6) setTimeout(() => { if (Leben.frei() && !Z.schlaeft) Blase.sag(sicher(wahl(INHALT.traeume)), 4200); }, 2600); },
};

/* ===== Pfannkuchenturm ===== */
SPIEL.turm = {
  faktor: .5, deckel: 120, SORTEN: [['#f7c670', '#c98434'], ['#f9d58b', '#d19a45'], ['#8a5a3a', '#5a2d17'], ['#f7c670', '#c98434'], ['#b9a4ea', '#7d62bf'], ['#f7b0b9', '#d56f80'], ['#a9d48a', '#6a9d4b']],
  HOEHEN: [[10, 'Höher als der Kühlschrank'], [20, 'Über den Dächern'], [30, 'Höher als der Berg'], [45, 'In den Wolken'], [60, 'Im Weltall'], [80, 'Am Mond vorbei'], [100, 'Fritz ist sprachlos']],
  init(g) { g.hh = 27; g.b0 = Math.min(210, g.w * .54); g.l = [{ x: g.w / 2, b: g.b0, s: 0 }]; g.cam = 0; g.serie = 0; g.weg = []; g.kopf = Spiele.figur('tf', { nurKopf: 1, mimik: 'froh' }, 92); g.kopf2 = Spiele.figur('tf2', { nurKopf: 1, mimik: 'staunen' }, 92); g.kopf3 = Spiele.figur('tf3', { nurKopf: 1, mimik: 'beleidigt' }, 92); this.neuer(g); },
  tempo: g => lerp(170, 540, Math.min(1.15, .16 * g.k + (g.l.length - 1) / lerp(72, 50, g.k))),
  weiter(g) { const o = g.l[g.l.length - 1]; o.b = Math.min(g.b0, Math.max(o.b, 90)); this.neuer(g); },
  neuer(g) { const o = g.l[g.l.length - 1], r = g.l.length % 2 ? 1 : -1; g.m = { x: r > 0 ? -20 : g.w + 20, b: o.b, r, s: g.l.length % 10 === 0 ? 2 : Math.floor(g.l.length / 10) % 2 ? [4, 5, 0][g.l.length % 3] : [0, 1, 3][g.l.length % 3] }; },
  y: (g, i) => g.h - 150 - i * g.hh + g.cam,
  runter(g) {
    const m = g.m, o = g.l[g.l.length - 1]; if (!m || g.ruhe > 0) return; const d = m.x - o.x, i = g.l.length, y = this.y(g, i); g.ruhe = .1;
    if (Math.abs(d) >= o.b - 5) { g.serie = 0; g.weg.push({ x: m.x, y, b: m.b, s: m.s, vx: m.r * 60, vy: 0, w: 0 }); g.staun = -1; Spiele.text('Daneben', m.x, y - 24); Spiele.aua(g, klemm(m.x, 40, g.w - 40), y); if (!Spiele.vorbei) { o.b = Math.min(g.b0, o.b + 14); this.neuer(g); } return; }
    if (Math.abs(d) <= lerp(8, 6.5, g.k)) { g.serie++; Spiele.best('perfekt', g.serie); const b = m.s === 2 ? Math.min(g.b0, o.b + 26) : g.serie >= 3 ? Math.min(g.b0, o.b + 10) : o.b; if (m.s === 2) Spiele.text('Schoko macht breit!', g.w / 2, y - 60, '#fff'); g.l.push({ x: o.x, b, s: m.s }); g.glanz = 1; Ton.klavier([60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84][Math.min(10, g.serie - 1)], .8, .3); Spiele.text(g.serie > 1 ? `Perfekt x${g.serie}` : 'Perfekt', o.x, y - 26, '#ffd25e'); Spiele.knall(o.x - b / 2, y, ['#ffd25e', '#fff'], 5, 120); Spiele.knall(o.x + b / 2, y, ['#ffd25e', '#fff'], 5, 120); if (g.serie % 5 === 0) { g.geld += 2; g.staun = 1.2; Ton.sag('froh'); } }
    else { g.serie = 0; const b = o.b - Math.abs(d), x = o.x + d / 2; g.l.push({ x, b, s: m.s }); const s = Math.sign(d); g.weg.push({ x: x + s * (b + Math.abs(d)) / 2, y, b: Math.abs(d), s: m.s, vx: s * 70, vy: -40, w: 0 }); Ton.fx.plopp(); }
    g.punkte = g.l.length - 1; g.wupp = 1; const h = this.HOEHEN.find(h => h[0] === g.punkte); if (h) { g.banner = [h[1], 2.2]; g.geld += 2; Ton.fx.gut(); } this.neuer(g);
  },
  neu(g, dt) {
    g.ruhe = Math.max(0, (g.ruhe || 0) - dt); g.wupp = Math.max(0, (g.wupp || 0) - dt * 6); g.glanz = Math.max(0, (g.glanz || 0) - dt * 2.5); g.schutz = 0; if (g.staun) g.staun = g.staun > 0 ? Math.max(0, g.staun - dt) : Math.min(0, g.staun + dt); if (g.banner && (g.banner[1] -= dt) < 0) g.banner = null;
    g.cam = lerp(g.cam, Math.max(0, g.l.length * g.hh - g.h * .42), 1 - Math.pow(.02, dt)); const m = g.m; m.x += m.r * this.tempo(g) * dt; if (m.x > g.w - 6 && m.r > 0) m.r = -1; if (m.x < 6 && m.r < 0) m.r = 1;
    for (const p of g.weg) { p.vy += 1300 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.w += p.vx * .02 * dt; } g.weg = g.weg.filter(p => p.y < g.h + 80);
  },
  pfann(c, x, y, b, s, glanz) {
    const [f, d] = this.SORTEN[s], h = 25; kasten(c, x - b / 2, y - h + 5, b, h - 3, Math.min(11, b / 2), d); kasten(c, x - b / 2, y - h, b, h - 7, Math.min(9, b / 2), f); if (b > 34) { c.globalAlpha = .45; kasten(c, x - b / 2 + 9, y - h + 4, b * .34, 4, 2, '#fff'); c.globalAlpha = 1; }
    if (s === 2 && b > 26) for (let i = 0; i < Math.floor(b / 24); i++) kasten(c, x - b / 2 + 10 + i * 24, y - 13, 8, 10 + i % 3 * 5, 4, '#3f1f10'); if (glanz) { c.globalAlpha = glanz * .8; kasten(c, x - b / 2 - 3, y - h - 3, b + 6, h + 5, 12, '#fff'); c.globalAlpha = 1; }
  },
  male(g, c) {
    c.save(); wackeln(g, c); const s = klemm(g.cam / (60 * g.hh), 0, 1), F = [['#ffd37a', '#ffe9b8'], ['#6db7f2', '#dff1fd'], ['#5a67c4', '#f7b79a'], ['#10173d', '#3d438f']], u = s * 3, i = Math.min(2, Math.floor(u)), k = u - i, mi = (a, b) => '#' + [1, 3, 5].map(j => Math.round(lerp(parseInt(a.substr(j, 2), 16), parseInt(b.substr(j, 2), 16), k)).toString(16).padStart(2, '0')).join('');
    c.fillStyle = verlauf(c, 0, g.h, mi(F[i][0], F[i + 1][0]), mi(F[i][1], F[i + 1][1])); c.fillRect(-9, -9, g.w + 18, g.h + 18);
    if (s > .6) { c.globalAlpha = (s - .6) * 2.5; for (let j = 0; j < 46; j++) kreis(c, (j * 97) % g.w, (j * 71 + g.cam * .1) % (g.h + 20), 1 + j % 3 * .7, '#fff'); kreis(c, g.w * .8, g.h * .2 + (1 - s) * 200, 34, '#fff3c8'); c.globalAlpha = 1; } c.globalAlpha = klemm(s * 6, 0, .75) * (1 - klemm((s - .75) * 4, 0, 1)); for (let j = 0; j < 5; j++) wolkeC(c, (j * 131 + 20) % g.w, ((j * 230 + g.cam * .45) % (g.h + 200)) - 80, .9 + j % 2 * .5); c.globalAlpha = 1;
    const ty = g.h - 150 + g.cam; if (ty < g.h + 60) { c.fillStyle = '#b06f35'; c.fillRect(-9, ty + 14, g.w + 18, g.h); c.fillStyle = '#c98a4b'; c.fillRect(-9, ty + 14, g.w + 18, 14); c.fillStyle = '#c9d6ec'; c.beginPath(); c.ellipse(g.w / 2, ty + 7, g.b0 * .68, 15, 0, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(g.w / 2, ty + 2, g.b0 * .68, 14, 0, 0, 7); c.fill(); }
    const n = g.l.length; g.l.forEach((p, j) => { const y = this.y(g, j); if (y > -40 && y < g.h + 40) this.pfann(c, p.x, y + (j === n - 1 ? g.wupp * 5 : 0), p.b, p.s, j === n - 1 ? g.glanz : 0); }); for (const p of g.weg) { c.save(); c.translate(p.x, p.y); c.rotate(p.w); this.pfann(c, 0, 12, p.b, p.s); c.restore(); }
    for (const [z, t, f] of Spiele.marken(g)) { const y = this.y(g, z) - 1; if (y > 60 && y < g.h - 150) Spiele.linie(g, c, y, t, f); }
    if (g.m) this.pfann(c, g.m.x, this.y(g, n), g.m.b, g.m.s); const k2 = g.staun > 0 ? g.kopf2 : g.staun < 0 ? g.kopf3 : g.kopf; male(c, k2, 10, g.h - 116 + Math.sin(g.t * 3) * 3, 92, 98);
    if (g.banner) { const [t, z] = g.banner; c.globalAlpha = Math.min(1, z * 2); Spiele.schrift(c, t, g.w / 2, g.h * .24, Math.min(27, g.w / t.length * 1.7), '#ffd25e'); c.globalAlpha = 1; } c.restore();
  },
};

/* ===== Naschhaufen: gleiche Leckereien verschmelzen ===== */
SPIEL.haufen = {
  faktor: .05, deckel: 160, ohneLeben: 1, spaeter: 1,
  ARTEN: [['apfel', '#ff8078'], ['banane', '#fff0a8'], ['eis', '#ffbcd9'], ['wrap', '#8fc0f7'], ['lyoner', '#a5dc8f'], ['suppe', '#ffc06a'], ['klopse', '#c9b3f5'], ['pasta', '#ff9d85'], ['schmarrn', '#83dbd2'], ['pfannkuchen', '#6f9bf0'], ['fritz', '#ffd25e']],
  RADIUS: [.052, .07, .09, .108, .13, .155, .18, .21, .24, .275, .315],
  init(g) {
    const B = Math.min(g.w - 24, 430), H = Math.min(g.h - g.so - 262, B * 1.26); g.k = { l: (g.w - B) / 2, r: (g.w + B) / 2, u: g.h - 40, o: g.h - 40 - H, b: B }; g.kopf = Spiele.figur('ha', { nurKopf: 1, mimik: 'froh' }, 104); g.kopf2 = Spiele.figur('ha2', { nurKopf: 1, mimik: 'gluecklich', offen: .8 }, 104); g.kopf3 = Spiele.figur('ha3', { nurKopf: 1, mimik: 'krank' }, 104); g.gross = Spiele.figur('hag', { nurKopf: 1, mimik: 'gluecklich' }, 150); this.ARTEN.forEach(a => a[0] !== 'fritz' && dingBild(a[0], 96));
    const a = Z.haufen; g.b = a && a.b.length ? a.b.map(([x, y, s]) => this.kugel(g, g.k.l + x * B, g.k.u - y * B, s)) : []; g.punkte = a ? a.p : 0; g.nies = a ? a.n : 2; g.hand = a ? a.h : 0; g.next = a ? a.x : this.zieh(); g.fx = g.w / 2; g.x = g.w / 2; g.zu = .3; g.kette = 0; g.voll = 0;
    const kn = el(`<button class="knopf klein hell" id="nies" style="box-shadow:none;margin-left:auto">Niesen <b>${g.nies}</b></button>`); $('#shud').append(kn); kn.onclick = () => { if (Spiele.an) this.niesen(g, kn); }; kn.disabled = !g.nies;
  },
  zieh: () => wahl([0, 0, 0, 1, 1, 1, 2, 2, 3, 4]),
  kugel(g, x, y, s) { const R = this.RADIUS[s] * g.k.b; return { x, y, vx: 0, vy: 0, w: 0, a: 0, s, R, r: R, m: R * R, alt: 0, ruhe: 0 }; },
  merken(g) { const k = g.k; Z.haufen = Spiele.vorbei ? null : { b: g.b.map(b => [+((b.x - k.l) / k.b).toFixed(4), +((k.u - b.y) / k.b).toFixed(4), b.s]), p: Math.floor(g.punkte), n: g.nies, h: g.hand, x: g.next }; },
  niesen(g, kn) { if (!g.nies || !g.b.length) return; g.nies--; g.laut = 1; kn.querySelector('b').textContent = g.nies; kn.disabled = !g.nies; Ton.sag('niesen', { vorrang: true }); g.wackel = 1.6; g.miene = [g.kopf3, 1]; for (const b of g.b) { b.vx += zufall(-420, 420); b.vy -= zufall(220, 620); } Spiele.text('Hatschi!', g.w / 2, g.k.o - 20, '#ffd25e'); },
  hoch(g) { if (g.zu > 0) return; const R = this.RADIUS[g.hand] * g.k.b, b = this.kugel(g, klemm(g.x, g.k.l + R + 1, g.k.r - R - 1), g.k.o - R - 12, g.hand); b.vy = 160; g.b.push(b); g.hand = g.next; g.next = this.zieh(); g.zu = .48; Ton.fx.plopp(); },
  neu(g, dt) {
    const k = g.k, n = 6, h = dt / n, G = 5.4 * k.b; g.zu -= dt; g.fx = lerp(g.fx, klemm(g.x, k.l + 20, k.r - 20), 1 - Math.pow(.000001, dt)); if (g.miene && (g.miene[1] -= dt) < 0) g.miene = null; if ((g.ket -= dt) < 0) g.kette = 0;
    for (const b of g.b) { b.alt += dt; b.ruhe -= dt; if (b.r < b.R) b.r = Math.min(b.R, b.r + b.R * dt * 5); }
    for (let q = 0; q < n; q++) {
      for (const b of g.b) { b.vy += G * h; b.px = b.x; b.py = b.y; b.x += b.vx * h; b.y += b.vy * h; } const ko = [];
      for (let z = 0; z < 3; z++) { for (let i = 0; i < g.b.length; i++) { const a = g.b[i]; for (let j = i + 1; j < g.b.length; j++) { const b = g.b[j], dx = b.x - a.x, dy = b.y - a.y, s = a.r + b.r; if (dx > s || dx < -s || dy > s || dy < -s) continue; const d2 = dx * dx + dy * dy; if (d2 >= s * s) continue; const d = Math.sqrt(d2) || .01, nx = dx / d, ny = dy / d, p = (s - d) * .7, M = a.m + b.m; a.x -= nx * p * b.m / M; a.y -= ny * p * b.m / M; b.x += nx * p * a.m / M; b.y += ny * p * a.m / M; if (z === 0) ko.push([a, b, nx, ny]); } }
        for (const b of g.b) { if (b.x < k.l + b.r) b.x = k.l + b.r; if (b.x > k.r - b.r) b.x = k.r - b.r; if (b.y > k.u - b.r) { b.y = k.u - b.r; b.boden = 1; } } }
      const vm = k.b * 3.4; for (const b of g.b) { b.vx = klemm((b.x - b.px) / h, -vm, vm) * .9985; b.vy = klemm((b.y - b.py) / h, -vm, vm); if (b.boden) { b.boden = 0; const t = (b.vx - b.w * b.r) * .12; b.vx -= t; b.w += t * 2 / b.r; } b.w *= .995; b.a += b.w * h; }
      for (const [a, b, nx, ny] of ko) { const tx = -ny, ty = nx, vt = (b.vx - a.vx) * tx + (b.vy - a.vy) * ty - (a.w * a.r + b.w * b.r), M = a.m + b.m, j = vt * .1, ja = j * b.m / M, jb = j * a.m / M; a.vx += tx * ja; a.vy += ty * ja; b.vx -= tx * jb; b.vy -= ty * jb; a.w += ja / a.r; b.w += jb / b.r; const vn = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (vn > 0) { const c = vn * .5; a.vx += nx * c * b.m / M; a.vy += ny * c * b.m / M; b.vx -= nx * c * a.m / M; b.vy -= ny * c * a.m / M; } }
    }
    const neu = []; for (let i = 0; i < g.b.length; i++) for (let j = i + 1; j < g.b.length; j++) { const a = g.b[i], b = g.b[j]; if (a.s !== b.s || a.weg || b.weg || a.ruhe > 0 || b.ruhe > 0) continue; if (Math.hypot(a.x - b.x, a.y - b.y) > a.r + b.r + 2) continue; a.weg = b.weg = 1; neu.push(this.eins(g, a, b)); }
    if (neu.length) g.b = g.b.filter(b => !b.weg).concat(neu.filter(Boolean));
    let hoch = 0; for (const b of g.b) if (b.alt > 1 && b.y - b.r < k.o && Math.abs(b.vy) < 160) hoch = 1; g.nahe = g.b.some(b => b.alt > 1 && b.y - b.r < k.o + k.b * .13); g.voll = hoch ? g.voll + dt : Math.max(0, g.voll - dt * 2); if (g.voll > 2.2) { g.titel = 'Pappsatt'; Z.haufen = null; Ton.fx.schlecht(); return Spiele.ende(); }
    if ((g.sp = (g.sp || 0) - dt) < 0) { g.sp = 1; this.merken(g); }
  },
  eins(g, a, b) {
    const x = (a.x + b.x) / 2, y = (a.y + b.y) / 2, s = a.s + 1; g.kette++; Spiele.best('kette', g.kette); Spiele.best('groesse', s); g.ket = 1.1; const A = this.ARTEN[Math.min(s, 10)]; Spiele.knall(x, y, [A[1], '#fff'], 8 + s, 120 + s * 16); Ton.klavier([60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84][Math.min(10, a.s + Math.min(3, g.kette - 1))], .5 + s * .05, .26); if (s > 4) g.miene = [g.kopf2, .7];
    if (s > 10) { g.punkte += 150; g.geld += 30; g.wackel = 1; Ton.sag('froh', { vorrang: true }); Spiele.text('Doppelfritz! +150', g.w / 2, y - 40, '#ffd25e'); return null; } const p = s * (s + 1) / 2 + (g.kette > 2 ? g.kette : 0); g.punkte += p; if (!g.laut) g.st.leise = Math.floor(g.punkte); if (Math.floor(g.punkte / 750) > Math.floor((g.punkte - p) / 750) && g.nies < 3) { g.nies++; const kn = $('#nies'); if (kn) { kn.querySelector('b').textContent = g.nies; kn.disabled = false; } Spiele.text('Ein Nieser extra', g.w / 2, g.k.o + 80, '#8fe3f5'); } if (g.kette > 2) { Spiele.text(`Kette x${g.kette}`, g.w / 2, g.k.o + 40, '#ffd25e'); if (g.kette === 5) Ton.sag('essen'); }
    if (s >= 8) { g.wackel = .5; Ton.fx.gut(); } if (s === 10) { ereignis('haufenfritz'); Ton.fx.selten(); Ton.sag('gewonnen', { vorrang: true }); Spiele.text('Ein Fritz!', g.w / 2, g.h * .4, '#ffd25e'); g.geld += 20; }
    const n = this.kugel(g, x, y, s); n.r = a.r * 1.05; n.ruhe = .09; n.alt = .5; n.vy = -60; return n;
  },
  einzeln(g, c, s, x, y, r, a = 0) {
    const A = this.ARTEN[s], innen = s === 10 ? g.gross : dingBild(A[0], 96); let b = c.lager['k' + s];
    if (!b && innen.fertig) { // Kugel samt Inhalt einmal malen, danach nur noch drehen
      const R = this.RADIUS[s] * g.k.b, d = c.dicht; b = c.lager['k' + s] = document.createElement('canvas'); b.width = b.height = Math.ceil(R * 2 * d) + 4; const k = b.getContext('2d'); k.setTransform(d, 0, 0, d, b.width / 2, b.width / 2); kreis(k, 0, 0, R, '#1b2350'); kreis(k, 0, 0, R - 2, A[1]); s === 10 ? k.drawImage(innen, -R * .86, -R * .98, R * 1.72, R * 1.83) : k.drawImage(innen, -R * .74, -R * .74, R * 1.48, R * 1.48); b.halb = b.width / 2 / d / R;
    }
    if (b) { const q = r * b.halb; c.save(); c.translate(x, y); c.rotate(a); c.drawImage(b, -q, -q, q * 2, q * 2); c.restore(); } else { kreis(c, x, y, r, '#1b2350'); kreis(c, x, y, r - 2, A[1]); }
    c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(x - r * .42, y - r * .55, r * .22, r * .12, -.7, 0, 7); c.fill();
  },
  male(g, c) {
    const k = g.k; c.save(); wackeln(g, c); Spiele.grund(g, 'g', c => { c.fillStyle = verlauf(c, 0, g.h, '#7f8fe0', '#f3b7cf'); c.fillRect(-14, -14, g.w + 28, g.h + 28); c.globalAlpha = .13; for (let i = 0; i < 40; i++) kreis(c, (i % 6) * 76 + (Math.floor(i / 6) % 2) * 38, Math.floor(i / 6) * 130 + 30, 17, '#fff'); c.globalAlpha = 1;
    kasten(c, k.l - 9, k.o - 8, k.b + 18, k.u - k.o + 18, 20, '#1b2350'); kasten(c, k.l - 5, k.o - 8, k.b + 10, k.u - k.o + 14, 16, '#a5672a'); kasten(c, k.l, k.o - 9, k.b, k.u - k.o + 9, 8, '#fff6df'); c.fillStyle = 'rgba(255,214,130,.35)'; for (let i = 0; i < 5; i++) c.fillRect(k.l + k.b * (.05 + i * .2), k.o - 9, k.b * .1, k.u - k.o + 9); });
    if (g.nahe) { c.globalAlpha = .55 + Math.sin(g.t * 9) * .35; c.strokeStyle = '#e24a4e'; c.lineWidth = 4; c.setLineDash([10, 9]); c.beginPath(); c.moveTo(k.l + 4, k.o); c.lineTo(k.r - 4, k.o); c.stroke(); c.setLineDash([]); c.globalAlpha = 1; }
    const R = this.RADIUS[g.hand] * k.b, hx = klemm(g.fx, k.l + R + 1, k.r - R - 1); if (g.zu <= 0) { c.globalAlpha = .28; c.strokeStyle = '#1b2350'; c.lineWidth = 3; c.setLineDash([4, 10]); c.beginPath(); c.moveTo(hx, k.o); c.lineTo(hx, k.u - 6); c.stroke(); c.setLineDash([]); c.globalAlpha = 1; }
    for (const b of g.b) this.einzeln(g, c, b.s, b.x, b.y, b.r, b.a); const kp = g.voll > .3 ? g.kopf3 : g.miene ? g.miene[0] : g.kopf; male(c, kp, klemm(hx, 56, g.w - 56) - 52, k.o - R * 2 - 122 + Math.sin(g.t * 3) * 2, 104, 110); if (g.zu <= .16) this.einzeln(g, c, g.hand, hx, k.o - R - 12, R * klemm(1 - g.zu * 5, .2, 1));
    const nr = 17, ny = g.so + 92; c.globalAlpha = .9; kasten(c, g.w - 64, ny - 34, 52, 70, 16, '#fff'); c.globalAlpha = 1; Spiele.schrift(c, 'Dann', g.w - 38, ny - 14, 14, '#1b2350', null); this.einzeln(g, c, g.next, g.w - 38, ny + 13, nr); const eb = Math.min(33, (g.w - 16) / 11), ex = g.w / 2 - eb * 5; for (let i = 0; i < 11; i++) this.einzeln(g, c, i, ex + i * eb, g.h - 14, 11); c.restore(); // unten: was aus was wird
  },
};
