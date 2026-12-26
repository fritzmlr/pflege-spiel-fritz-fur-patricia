/* Oberfläche: Kopfzeile, Blätter, Laden, Album, Aufgaben, Karte, Einstellungen */
const FARBE = { hunger: '#ffb347', durst: '#5fb4f5', sauber: '#7fe0c4', energie: '#ffe04f', spass: '#c9a0f2', gesund: '#ff8d8d' };
const preisSchild = n => `<span class="preis">${ding('muenze', 20)}${n}</span>`;

const HUD = {
  bauen() {
    $('#hud').innerHTML = `<button id="level" aria-label="Level" data-a="levelInfo"></button>${Object.keys(WERTE).map(w => `<button class="wert" id="w-${w}" data-a="wertInfo" data-x="${w}" style="--f:${FARBE[w]}" aria-label="${WERTE[w]}"><i></i>${SYM[w]}</button>`).join('')}<button id="muenzen" data-a="laden" aria-label="Münzen">${ding('muenze', 27)}<span></span></button>`;
    $('#links').innerHTML = `<button class="rund" id="k-karte" data-a="karte" aria-label="Karte und Geschichte">${SYM.karte}</button><button class="rund" id="k-aufgabe" data-a="aufgaben" aria-label="Aufgaben">${SYM.aufgabe}</button>`;
    $('#rechts').innerHTML = `<button class="rund" id="k-album" data-a="album" aria-label="Album">${SYM.album}</button><button class="rund" id="k-laden" data-a="laden" aria-label="Laden">${SYM.laden}</button><button class="rund" id="k-mehr" data-a="mehr" aria-label="Einstellungen">${SYM.mehr}</button>`;
    $('#nav').innerHTML = Object.keys(RAUM).map(r => `<button class="nav" data-a="raum" data-x="${r}" aria-label="${RAUM[r].name}">${SYM[{ kueche: 'kueche', bad: 'bad', schlaf: 'schlaf', spiel: 'spiel', apotheke: 'apotheke', schrank: 'schrank' }[r]]}</button>`).join('');
    this.neu(); this.punkte();
  },
  neu() {
    if (!$('#level')) return;
    for (const w in WERTE) { const e = $('#w-' + w); e.firstElementChild.style.height = Z.w[w] + '%'; e.classList.toggle('tief', Z.w[w] < 26); }
    const l = $('#level'); l.textContent = Z.level; l.style.setProperty('--p', (Z.level >= MAX_LEVEL ? 100 : Z.xp / xpFuer(Z.level) * 100) + '%');
    $('#muenzen span').textContent = Z.muenzen; const b = $('#bmuenzen span'); if (b) b.textContent = Z.muenzen;
  },
  huepf(s) { const e = $(s); if (!e) return; e.classList.remove('huepf'); void e.offsetWidth; e.classList.add('huepf'); },
  punkte() {
    if (!$('#k-karte') || !Z.tag) return;
    const auf = Z.tag.aufgaben.some(a => a.stand >= a.n && !a.geholt) || !Z.tag.geschenk;
    $('#k-aufgabe').classList.toggle('punkt', auf); $('#k-aufgabe').classList.toggle('wackel', !Z.tag.geschenk);
    Geschichte.melden(); $('#k-karte').classList.toggle('punkt', Geschichte.bereit()); $('#k-album').classList.toggle('punkt', Object.keys(Z.album).some(k => !(Z.gesehen || {})[k]));
    for (const [r, w, g] of [['bad', 'sauber', 30], ['schlaf', 'energie', 25], ['spiel', 'spass', 26]]) $(`.nav[data-x=${r}]`).classList.toggle('punkt', Z.w[w] < g);
    $('.nav[data-x=kueche]').classList.toggle('punkt', Z.w.hunger < 32 || Z.w.durst < 32); $('.nav[data-x=apotheke]').classList.toggle('punkt', Z.krank);
  },
  spaeter: [],
  toast(t, s = 'stern') { if (!$('#spiel').hidden || !$('#szene').hidden) { this.spaeter.push([t, s]); return; } const e = el(`<div class="toast">${SYM[s] || SYM.stern}<span>${sicher(t)}</span></div>`); $('#toasts').append(e); while ($('#toasts').children.length > 2) $('#toasts').firstElementChild.remove(); setTimeout(() => e.remove(), 2600); },
};

/* ---------- Effekte ---------- */
const FX = {
  flieg(html, x, y, o = {}) { // Teilchen mit Web-Animation
    const r = $('#app').getBoundingClientRect(), e = el(`<div class="fx">${html}</div>`); e.style.cssText = `left:${x - r.left}px;top:${y - r.top}px`; $('#effekte').append(e);
    const dx = o.dx ?? zufall(-40, 40), dy = o.dy ?? zufall(-110, -60);
    const a = e.animate([{ transform: 'translate(-50%,-50%) scale(.4)', opacity: 1 }, { transform: `translate(calc(-50% + ${dx * .6}px),calc(-50% + ${dy * .7}px)) scale(${o.s || 1})`, opacity: 1, offset: .5 }, { transform: `translate(calc(-50% + ${dx}px),calc(-50% + ${dy + (o.fall || 0)}px)) scale(${o.s2 || .8}) rotate(${o.dreh || 0}deg)`, opacity: 0 }], { duration: o.ms || 1000, easing: 'ease-out' });
    a.onfinish = () => e.remove(); setTimeout(() => e.remove(), (o.ms || 1000) + 200);
  },
  herzen(n = 3, x, y) { const r = $('#fritz').getBoundingClientRect(); for (let i = 0; i < n; i++) this.flieg(`<svg width="30" height="30" viewBox="-13 -13 26 22">${HERZ(0, 0, 1, wahl(['#e24a6e', '#ff8d8d', '#ffd25e']))}</svg>`, x ?? r.left + r.width * zufall(.2, .8), y ?? r.top + r.height * zufall(.1, .4), { ms: zufall(900, 1500), dreh: zufall(-20, 20) }); },
  zahl(t, x, y) { const r = $('#fritz').getBoundingClientRect(); this.flieg(`<span class="zahl">${t}</span>`, x ?? r.left + r.width / 2, y ?? r.top + r.height * .2, { dx: 0, dy: -70, ms: 1100, s2: 1 }); },
  kruemel(f = ['#f7c670', '#c98434']) { const [x, y] = Fritz.mundPunkt(); for (let i = 0; i < 7; i++) this.flieg(`<svg width="9" height="9"><circle cx="4.5" cy="4.5" r="${zufall(2, 4.5)}" fill="${wahl(f)}"/></svg>`, x, y, { dx: zufall(-55, 55), dy: -20, fall: 100, ms: 700 }); },
  konfetti(n = 46) { if (RUHIG) return; const r = $('#app').getBoundingClientRect(); for (let i = 0; i < n; i++) this.flieg(`<svg width="13" height="13"><rect width="${zufall(6, 13)}" height="${zufall(5, 10)}" rx="2" fill="${wahl(['#2b5fd9', '#ffd25e', '#e24a6e', '#fff', '#3f9b5e'])}"/></svg>`, r.left + r.width / 2, r.top + r.height * .38, { dx: zufall(-190, 190), dy: zufall(-240, -20), fall: zufall(160, 420), ms: zufall(1200, 2100), dreh: zufall(-600, 600), s2: 1 }); },
};

/* ---------- Sprechblase und Stimme ---------- */
const Blase = {
  sag(t, ms = 2400, art = '') { if (!t) return; const b = $('#blase'); b.hidden = true; void b.offsetWidth; b.className = art; b.innerHTML = t; b.hidden = false; clearTimeout(this.t); this.t = setTimeout(() => this.weg(), ms); },
  weg() { $('#blase').hidden = true; },
};
async function sprich(id, o = {}) { if (o.text !== false && INHALT.stimme[id]) Blase.sag(sicher(INHALT.stimme[id]), o.ms || 2300); return Ton.sag(id, o); }
const spruch = k => Blase.sag(sicher(wahl(INHALT.sprueche[k])), 3000);

/* ---------- Meldungen (nacheinander) ---------- */
const Meldung = {
  schlange: Promise.resolve(), offen: 0,
  zeig(o) { this.offen++; const p = this.schlange.then(() => new Promise(ok => {
      const m = $('#meldung'); m.innerHTML = `<div class="karte" role="dialog" aria-modal="true">${o.bild || ''}<h2>${o.titel}</h2>${o.text ? `<p>${o.text}</p>` : ''}${o.html || ''}${(o.knoepfe || [['ok', 'Weiter']]).map(([w, t, k]) => `<button class="knopf voll ${k || ''}" data-w="${w}">${t}</button>`).join('')}</div>`; m.hidden = false; if (o.auf) o.auf(m);
      m.onclick = e => { const b = e.target.closest('[data-w]'); if (!b) return; if (o.pruef && b.dataset.w === 'ok' && !o.pruef(m)) return; Ton.fx.tipp(); const wert = o.lies ? o.lies(m) : null; m.hidden = true; m.innerHTML = ''; ok(wert ?? b.dataset.w); };
    })); this.schlange = p.catch(() => {}).then(() => { this.offen--; }); return p; },
};
async function levelFeiern() {
  while (levelAuf.length) {
    const l = levelAuf.shift(), geld = 10 + l * 2, neu = freiAb(l); Z.muenzen += geld; HUD.neu(); Speicher.bald(); Ton.fx.level(); FX.konfetti(); Fritz.jubel(1600);
    await Meldung.zeig({ titel: `Level ${l}`, text: `Plus ${geld} Münzen.${neu.length ? ' Neu freigeschaltet:' : ''}`, html: neu.length ? `<div class="reihe">${neu.slice(0, 6).map(([a, x]) => `<div>${bildVon(a, x)}<span>${sicher(x.name)}</span></div>`).join('')}</div>` : '', knoepfe: [['ok', 'Super']] });
    if (l === 10 && !Z.hund) await hundKommt();
    HUD.punkte(); if (Raum.id === 'spiel') Raum.schale();
  }
}
async function hundKommt() {
  Ton.sag('wuff-1', { tempo: 1.6, fremd: true });
  const n = await Meldung.zeig({ bild: `<div style="width:170px">${HUNDSVG}</div>`, titel: 'Da sitzt ein Hund', text: 'Er ist Fritz nachgelaufen und will bleiben. Wie heißt er?', html: `<input type="text" id="hundname" maxlength="14" autocomplete="off" aria-label="Name des Hundes">`, knoepfe: [['ok', 'Willkommen']], pruef: m => { const i = $('#hundname', m); if (!i.value.trim()) { i.focus(); return false; } return true; }, lies: m => $('#hundname', m).value.trim() });
  Z.hund = n; Speicher.sichern(); Hund.zeig(); ereignis('hund');
}

/* ---------- Bilder für Waren ---------- */
function kleidBild(k) {
  if (k.teil === 'hut') return `<svg viewBox="10 -46 280 168">${Kleid.hut(k)}</svg>`;
  if (k.teil === 'haare') return fritzSVG({ nurKopf: true, outfit: { haare: k.id }, box: '24 0 252 244' });
  if (k.teil === 'bart') return fritzSVG({ nurKopf: true, mimik: 'froh', outfit: { haare: Z.outfit.haare, bart: k.id }, box: '72 128 156 130' });
  if (k.teil === 'schuhe') return `<svg viewBox="94 334 112 62">${Kleid.schuh(k)}</svg>`;
  if (k.teil === 'guertel') return `<svg viewBox="98 284 104 60">${Kleid.guertel(k)}</svg>`;
  if (k.teil === 'uhr') return `<svg viewBox="-20 36 40 38">${Kleid.uhr(k)}</svg>`;
  if (k.teil === 'brille') return `<svg viewBox="44 84 212 104">${Kleid.brille(k)}</svg>`;
  if (k.teil === 'unten') return `<svg viewBox="82 292 136 100">${Kleid.beine(k, k.art === 'bade' ? { art: 'barfuss' } : null)}</svg>`;
  return `<svg viewBox="70 198 160 128"><g transform="translate(110 228) rotate(24)">${Kleid.arm(k, 1)}</g><g transform="translate(190 228) rotate(-24)">${Kleid.arm(k, -1)}</g>${Kleid.rumpf(k, 'b' + (++svgNr))}</svg>`;
}
const tapeteBild = t => `<svg viewBox="0 0 120 120"><clipPath id="tp${++svgNr}"><rect width="120" height="120" rx="18"/></clipPath><g clip-path="url(#tp${svgNr})">${wandMuster(t.muster, t.wand || '#ffd37a', t.wand2 || '#ffc65c')}</g></svg>`;
function bildVon(art, x) { return art === 'essen' || art === 'medizin' ? ding(x.id) : art === 'kleid' ? kleidBild(x) : art === 'tapete' ? tapeteBild(x) : art === 'spiel' ? Spiele.bild(x.id) : ding('geschenk'); }

/* ---------- Blätter ---------- */
const Blatt = {
  auf(titel, html, o = {}) {
    const b = $('#blatt'), oben = b.hidden ? 0 : ($('.inhalt', b) || {}).scrollTop; const war = b.dataset.n; b.dataset.n = o.n || titel;
    b.innerHTML = `<div class="blatt" role="dialog" aria-label="${titel}" ${war === b.dataset.n && !b.hidden ? 'style="animation:none"' : ''}><header><h2>${titel}</h2>${o.geld ? `<div id="bmuenzen">${ding('muenze', 26)}<span>${Z.muenzen}</span></div>` : ''}<button class="rund" data-a="zu" aria-label="Schließen">${SYM.zu}</button></header>${o.reiter || ''}<div class="inhalt">${html}</div></div>`;
    b.hidden = false; if (war === b.dataset.n && oben && !o.oben) $('.inhalt', b).scrollTop = oben;
  },
  zu() { const b = $('#blatt'); if (b.hidden) return; b.hidden = true; b.innerHTML = ''; b.dataset.n = ''; if (Kochen.an) Kochen.stopp(); Raum.schale(); levelFeiern(); },
  offen: () => !$('#blatt').hidden,
};
const reiter = (a, l, an) => `<div class="reiter" role="tablist">${l.map(([k, t]) => `<button role="tab" data-a="${a}" data-x="${k}" aria-selected="${k === an}">${t}</button>`).join('')}</div>`;

const Laden = {
  tab: 'essen',
  zeig(tab, oben) {
    if (tab) this.tab = tab; const T = [['essen', 'Küche'], ['kleid', 'Kleidung'], ['tapete', 'Tapeten'], ['medizin', 'Medizin']];
    const L = { essen: KUECHE, kleid: INHALT.kleidung, tapete: INHALT.tapeten, medizin: INHALT.medizin }[this.tab];
    const karten = [...L].filter(x => x.preis || x.medaillen).sort((a, b) => (a.ab || 99) - (b.ab || 99) || a.preis - b.preis).map(x => {
      const zu = x.ab > Z.level || (x.medaillen && !Z.besitz.includes(x.id)), hat = Z.besitz.includes(x.id), n = this.tab === 'essen' ? Z.vorrat[x.id] : this.tab === 'medizin' ? Z.medizin[x.id] : 0;
      return `<button class="ware ${zu ? 'zu' : ''}" data-a="kauf" data-x="${x.id}" ${zu ? 'aria-disabled="true"' : ''}>${bildVon(this.tab, x)}<span>${sicher(x.name)}</span>${zu ? `<span class="preis zu">${x.medaillen ? x.medaillen + ' Medaillen' : 'ab Level ' + x.ab}</span>` : hat ? '<span class="preis ok">gehört dir</span>' : preisSchild(x.preis)}${n ? `<b class="menge">${n}</b>` : ''}</button>`;
    }).join('');
    Blatt.auf('Laden', `<div class="gitter">${karten}</div>`, { geld: 1, n: 'laden', reiter: reiter('ladenTab', T, this.tab), oben });
  },
  async kauf(id) {
    const x = [...KUECHE, ...INHALT.kleidung, ...INHALT.tapeten, ...INHALT.medizin].find(e => e.id === id);
    if (x.medaillen && !Z.besitz.includes(id)) { Ton.fx.schlecht(); return HUD.toast(`Du hast ${MEDAILLEN.summe()} von ${x.medaillen} Medaillen`, 'schloss'); }
    if (x.ab > Z.level) { Ton.fx.schlecht(); return HUD.toast(`Gibt es ab Level ${x.ab}`, 'schloss'); }
    if (Z.besitz.includes(id)) { if (this.tab === 'kleid') { Blatt.zu(); Raum.geh('schrank'); Schrank.trage(id); } else this.tapete(x); return; }
    if (Z.muenzen < x.preis) { Ton.fx.schlecht(); return HUD.toast('Dafür fehlen noch ' + (x.preis - Z.muenzen) + ' Münzen'); }
    Z.muenzen -= x.preis; Ton.fx.muenze(); ereignis('kaufen');
    if (this.tab === 'essen') Z.vorrat[id] = (Z.vorrat[id] || 0) + 1; else if (this.tab === 'medizin') Z.medizin[id] = (Z.medizin[id] || 0) + 1;
    else { Z.besitz.push(id); xp(12); if (this.tab === 'kleid') { insAlbum('k-' + id, x.name); Schrank.trage(id, true); } }
    HUD.neu(); Speicher.sichern(); if (this.tab === 'tapete') await this.tapete(x); if (Blatt.offen()) this.zeig();
  },
  async tapete(t) {
    const r = RAUM[Raum.id] ? Raum.id : 'kueche';
    const w = await Meldung.zeig({ bild: `<div style="width:120px">${tapeteBild(t)}</div>`, titel: t.name, text: 'In welches Zimmer?', knoepfe: [...Object.keys(RAUM).filter(k => k !== 'apotheke').map(k => [k, RAUM[k].name, k === r ? '' : 'hell']), ['nix', 'Später', 'hell']] });
    if (RAUM[w]) { Z.tapete[w] = t.id; Speicher.sichern(); Blatt.zu(); Raum.geh(w); }
  },
};

/* ---------- Aufgaben ---------- */
const MEILEN = { 3: 40, 7: 80, 14: 150, 30: 400, 50: 600, 75: 800, 100: 1500 };
const Aufgaben = {
  zeig() {
    const t = Z.tag, alle = t.aufgaben.every(a => a.geholt);
    Blatt.auf('Heute', `<div class="zeile ${t.geschenk ? 'fertig' : ''}">${ding(t.geschenk ? 'f-postkarte' : 'geschenk', 44)}<div><b>${t.geschenk ? 'Nachricht von Fritz' : 'Ein Geschenk von Fritz'}</b><p>${t.geschenk ? sicher(t.nachricht || '') : 'Jeden Tag ein neues.'}</p></div>${t.geschenk ? '' : '<button class="knopf gelb klein" data-a="geschenk">Auf</button>'}</div>
      ${Duell.zeile()}<h3 class="zwi">Aufgaben</h3>${t.aufgaben.map((a, i) => `<div class="zeile ${a.geholt ? 'fertig' : ''}"><div><b>${a.text}</b><div class="balken"><i style="width:${a.stand / a.n * 100}%"></i></div></div>${a.geholt ? `<span style="width:26px;color:var(--gruen)">${SYM.haken}</span>` : a.stand >= a.n ? `<button class="knopf gelb klein" data-a="lohn" data-x="${i}">+${a.lohn}</button>` : `<span>${a.stand}/${a.n}</span>`}</div>`).join('')}
      <div class="zeile ${t.bonus ? 'fertig' : ''}">${ding('gold', 44)}<div><b>Alle geschafft</b><p>${INHALT.geld.alleAufgaben} Münzen und etwas zu essen</p></div>${t.bonus ? `<span style="width:26px;color:var(--gruen)">${SYM.haken}</span>` : `<button class="knopf gelb klein" data-a="bonus" ${alle ? '' : 'disabled'}>Holen</button>`}</div>
      <p style="text-align:center;padding:8px 10px 0;font-size:15px">Du warst schon an ${Z.besuche} ${Z.besuche === 1 ? 'Tag' : 'Tagen'} hier.${(m => m ? ` Bei ${m} gibt es ${MEILEN[m]} Münzen extra.` : '')(Object.keys(MEILEN).find(m => m > Z.besuche))}</p>`, { n: 'aufgaben', geld: 1 });
  },
  lohn(i) { const a = Z.tag.aufgaben[i]; if (a.geholt || a.stand < a.n) return; a.geholt = true; muenzen(a.lohn); xp(Math.max(30, a.lohn * 1.7)); Ton.fx.muenze(); ereignis('aufgabe'); this.zeig(); },
  bonus() { if (Z.tag.bonus || !Z.tag.aufgaben.every(a => a.geholt)) return; Z.tag.bonus = true; const e = wahl(INHALT.essen.filter(x => x.ab <= Z.level && x.id !== 'gold')); Z.vorrat[e.id] = (Z.vorrat[e.id] || 0) + 1; muenzen(INHALT.geld.alleAufgaben); xp(60); Ton.fx.gut(); HUD.toast('In der Küche: ' + e.name, 'hunger'); this.zeig(); },
  async geschenk() {
    if (Z.tag.geschenk) return; Z.tag.geschenk = true; const n = INHALT.nachrichten[Z.nachricht++ % INHALT.nachrichten.length]; Z.tag.nachricht = n;
    const extra = MEILEN[Z.besuche] || 0, geld = INHALT.geld.geschenk + Math.min(Z.besuche, 15) + extra, e = wahl(INHALT.essen.filter(x => x.ab <= Z.level && x.id !== 'gold')); Z.vorrat[e.id] = (Z.vorrat[e.id] || 0) + 1; muenzen(geld); xp(20); Ton.fx.gut(); FX.konfetti(30); HUD.punkte(); Speicher.sichern();
    await Meldung.zeig({ bild: ding(e.id, 90), titel: sicher(n), text: `Dazu ${geld} Münzen und ${sicher(e.name)}.${extra ? ` Und das für ${Z.besuche} Tage mit mir.` : ''}`, knoepfe: [['ok', 'Danke, Maus']] }); if (Blatt.offen()) this.zeig(); levelFeiern();
  },
};

/* ---------- Album ---------- */
const Album = {
  tab: 'funde',
  teile() {
    return {
      funde: ['Fundstücke', INHALT.funde.map(f => ({ id: f.id, name: f.name, text: f.text, bild: ding(f.id), selten: f.selten, wo: 'Zu finden: ' + (INHALT.geschichte.find(g => g.id === f.ort) || {}).ort }))],
      essen: ['Essen', KUECHE.map(e => ({ id: 'e-' + e.id, name: e.name, text: e.liebling ? 'Eins seiner Lieblingsessen.' : 'Schon mal probiert.', bild: ding(e.id), wo: 'Fütter Fritz damit.' }))],
      kleid: ['Kleidung', INHALT.kleidung.filter(k => k.preis || k.medaillen).map(k => ({ id: 'k-' + k.id, name: k.name, text: 'Hängt im Schrank.', bild: kleidBild(k), wo: k.medaillen ? `Gibt es für ${k.medaillen} Medaillen.` : `Im Laden ab Level ${k.ab}.` }))],
      momente: ['Momente', MOMENTE.map(m => ({ id: m[0], name: m[1], text: m[2], bild: `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="29" fill="#c78a17"/><circle cx="32" cy="30" r="27" fill="#ffd25e"/><g transform="translate(14 12) scale(1.500)" fill="#a3660c"><path d="M12 1.500L15.300 8.400L22.800 9.300L17.300 14.500L18.700 22L12 18.300L5.300 22L6.700 14.500L1.200 9.300L8.700 8.400Z"/></g></svg>`, wo: m[2] }))],
      medaillen: ['Medaillen', Object.entries(MEDAILLEN.ziele).flatMap(([id, zi]) => zi.map((z, i) => ({ id: `md-${id}-${i + 1}`, name: `${INHALT.spiele[id].name}: ${MEDAILLEN.namen[i]}`, text: `${z}${MEDAILLEN.einheit(id)} geschafft.`, bild: MEDAILLEN.bild(i + 1), selten: i + 1, wo: `Hol ${z}${MEDAILLEN.einheit(id)}.` })))],
      orte: ['Orte', INHALT.geschichte.map(g => ({ id: 'o-' + g.id, name: g.ort, text: 'Kapitel „' + g.titel + '“', bild: `<svg viewBox="0 200 400 400">${SZENE[g.szene]()}</svg>`, wo: 'Kommt in der Geschichte.' }))],
      ...(INHALT.fotos.length ? { fotos: ['Fotos', INHALT.fotos.map((f, i) => ({ id: 'p-' + i, name: f.titel || 'Foto ' + (i + 1), text: f.text || '', bild: `<img src="${sicher(f.datei)}" alt="" loading="lazy">`, foto: f.datei, leer: ding('foto'), wo: 'Finde das Paar im Memory.' }))] } : {}),
    };
  },
  zeig(tab, oben) {
    if (tab) this.tab = tab; const T = this.teile(), [n, l] = T[this.tab], hat = l.filter(x => Z.album[x.id]).length, voll = hat === l.length, g = Z.gesehen = Z.gesehen || {};
    const alle = Object.values(T).flatMap(t => t[1]), ges = alle.filter(x => Z.album[x.id]).length;
    Blatt.auf('Album', `<div class="zeile"><div><b>${n}: ${hat} von ${l.length}</b><div class="balken"><i style="width:${hat / l.length * 100}%"></i></div></div>${Z.belohnt[this.tab] ? `<span style="width:26px;color:var(--gruen)">${SYM.haken}</span>` : `<button class="knopf gelb klein" data-a="albumLohn" ${voll ? '' : 'disabled'}>+300</button>`}</div>
      <div class="gitter vier">${l.map(x => { const da = Z.album[x.id], neu = da && !g[x.id]; return `<button class="sticker ${da ? 'selten' + (x.selten || 1) : 'leer'} ${neu ? 'neu' : ''}" data-a="sticker" data-x="${x.id}" aria-label="${da ? sicher(x.name) : 'Noch nicht gefunden'}">${da ? x.bild : x.leer || x.bild}</button>`; }).join('')}</div><p style="text-align:center;padding-top:14px;font-size:15px">Insgesamt ${ges} von ${alle.length} gesammelt</p>`, { n: 'album', reiter: reiter('albumTab', Object.entries(T).map(([k, v]) => [k, v[0]]), this.tab), oben });
    l.forEach(x => { if (Z.album[x.id]) g[x.id] = 1; }); HUD.punkte(); Speicher.bald();
  },
  sticker(id) {
    const x = Object.values(this.teile()).flatMap(t => t[1]).find(e => e.id === id), da = Z.album[id];
    Meldung.zeig({ bild: `<div class="sticker ${da ? 'selten' + (x.selten || 1) : 'leer'}" style="width:${x.foto && da ? 260 : 150}px">${da ? x.bild : x.leer || x.bild}</div>`, titel: da ? sicher(x.name) : 'Noch geheim', text: da ? sicher(x.text) + (Z.funde[id] > 1 ? ` Schon ${Z.funde[id]}x gefunden.` : '') : sicher(x.wo), knoepfe: [['ok', 'Zurück']] });
  },
  lohn() { if (Z.belohnt[this.tab]) return; Z.belohnt[this.tab] = 1; muenzen(300); xp(100); Ton.fx.level(); FX.konfetti(); this.zeig(); },
};

/* ---------- Geschichte und Karte ---------- */
const Geschichte = {
  // Ziel-Arten: 'rekord:spiel', 'medaillen', 'sterne', 'sammlung' zählen insgesamt, alles andere ab Beginn des Kapitels
  wert(z) { const [a, id] = z[0].split(':'); return a === 'rekord' ? Math.floor(Z.rekord[id] || 0) : a === 'medaillen' ? MEDAILLEN.summe() : a === 'sterne' ? Object.values(Z.sterne).reduce((s, x) => s + x, 0) : a === 'sammlung' ? Object.keys(Z.funde).length : zahl(z[0]) - (Z.kapitelBasis[z[0]] || 0); },
  // Hängt sie fünf Tage länger als geplant, werden die schwersten Ziele leichter
  milde() { const g = INHALT.geschichte[Z.kapitel]; return !!g && Z.besuche >= (g.tag || 1) + 5; },
  soll(z) { return this.milde() && /^(rekord:|medaillen|sterne|sammlung)/.test(z[0]) ? Math.ceil(z[1] * .6) : z[1]; },
  stand(z) { return klemm(this.wert(z), 0, this.soll(z)); },
  melden() { // geschaffte Ziele einmal feiern
    const g = INHALT.geschichte[Z.kapitel]; if (!g) return; const da = g.ziele.map((z, i) => i).filter(i => this.stand(g.ziele[i]) >= this.soll(g.ziele[i]));
    if (!Z.zielDa || Z.zielDa.k !== Z.kapitel) { Z.zielDa = { k: Z.kapitel, l: da }; return; }
    for (const i of da) if (!Z.zielDa.l.includes(i)) { Z.zielDa.l.push(i); Z.muenzen += INHALT.geld.kapitelziel; HUD.toast(`Ziel geschafft: ${this.text(g.ziele[i])}, plus ${INHALT.geld.kapitelziel} Münzen`, 'karte'); }
  },
  text(z) { return z[2].replace('{n}', this.soll(z)); },
  bereit() { const g = INHALT.geschichte[Z.kapitel]; return !!g && Z.level >= g.ab && Z.besuche >= (g.tag || 1) && g.ziele.every(z => this.stand(z) >= this.soll(z)); },
  karte() {
    Blatt.auf('Unsere Geschichte', INHALT.geschichte.map((g, i) => {
      const da = i < Z.kapitel, jetzt = i === Z.kapitel, such = da && !Z.tag.orte[g.id];
      return `<div class="kapitel ${da || jetzt ? '' : 'zu'}">${da ? `<div class="bild">${szeneBild(g.szene)}</div>` : ''}<div class="txt"><h3>${da || jetzt ? sicher(g.titel) : 'Kapitel ' + (i + 1)}</h3>${da ? `<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="knopf klein" data-a="besuch" data-x="${g.id}">Hingehen</button><button class="knopf klein hell" data-a="nochmal" data-x="${i}">Noch mal ansehen</button>${such ? '' : ''}</div>` : jetzt ? `<div class="ziel">${Z.level >= g.ab ? SYM.haken : '<i></i>'}Level ${g.ab} erreichen</div>${g.tag ? `<div class="ziel">${Z.besuche >= g.tag ? SYM.haken : '<i></i>'}An ${g.tag} Tagen bei Fritz sein (${Math.min(Z.besuche, g.tag)}/${g.tag})</div>` : ''}${g.ziele.map(z => `<div class="ziel">${this.stand(z) >= this.soll(z) ? SYM.haken : '<i></i>'}<span>${this.text(z)} (${this.stand(z)}/${this.soll(z)})</span></div>`).join('')}${this.milde() ? '<p style="font-size:15px">Fritz drückt ein Auge zu: Die schweren Ziele sind jetzt leichter.</p>' : ''}<button class="knopf gelb klein" data-a="kapitel" ${this.bereit() ? '' : 'disabled'}>Kapitel ansehen</button>` : '<p style="font-size:15px">Kommt danach.</p>'}</div></div>`;
    }).join('') + (Z.briefGelesen ? '<button class="knopf gelb voll" data-a="brief">Fritz’ Brief lesen</button>' : ''), { n: 'karte' });
  },
  async spiel(i) {
    const g = INHALT.geschichte[i], neu = i === Z.kapitel; if (neu && !this.bereit()) return; Blatt.zu(); await this.zeigen(g);
    if (neu) {
      Z.kapitel++; Z.kapitelBasis = { ...Z.zaehler }; insAlbum('o-' + g.id, g.ort); const b = g.belohnung; Z.muenzen += b.muenzen; let html = '';
      if (b.item && !Z.besitz.includes(b.item)) { Z.besitz.push(b.item); const k = kleidVon(b.item); insAlbum('k-' + k.id, k.name); html = `<div class="reihe"><div>${kleidBild(k)}<span>${sicher(k.name)}</span></div></div>`; }
      xp(60); Speicher.sichern(); HUD.neu(); HUD.punkte();
      if (g.brief) await this.brief();
      Ton.fx.gut(); FX.konfetti(); const w = await Meldung.zeig({ titel: 'Neuer Ort: ' + sicher(g.ort), text: `Plus ${b.muenzen} Münzen. Dort kannst du jeden Tag nach Fundstücken suchen.`, html, knoepfe: [['hin', 'Gleich hingehen'], ['ok', 'Später', 'hell']] });
      if (w === 'hin') Raum.geh('ort:' + g.id); levelFeiern();
    }
  },
  zeigen(g) {
    return new Promise(ok => {
      const s = $('#szene'); let n = -1; Fritz.finger = false; Blase.weg();
      const mim = t => /liebe/i.test(t) ? 'kraulen' : /müde|weg/i.test(t) ? 'muede' : /cool|Glaube ich|Gehört|gehört/.test(t) ? 'frech' : 'froh';
      s.innerHTML = `<div class="sb">${szeneBild(g.szene)}</div><div class="kopfz">${sicher(g.titel)}</div><div class="fz"></div><button class="rund" aria-label="Überspringen">${SYM.zu}</button><div class="text" role="button" tabindex="0"></div>`; s.hidden = false;
      const ende = () => { s.hidden = true; s.innerHTML = ''; ok(); };
      const weiter = () => { if (++n >= g.zeilen.length) return ende(); const t = g.zeilen[n]; $('.fz', s).innerHTML = fritzSVG({ mimik: mim(t) }); $('.text', s).innerHTML = `<span>${sicher(t)}</span><small>${n + 1 < g.zeilen.length ? 'Weiter' : 'Ende'}</small>`; Ton.klavier([72, 74, 76, 79, 81, 84][n % 6], 1.200, .2); };
      s.onclick = e => { if (e.target.closest('.rund')) ende(); else weiter(); }; s.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') weiter(); }; weiter();
    });
  },
  brief() {
    return new Promise(ok => {
      $('#toasts').innerHTML = ''; const s = $('#szene'); s.innerHTML = `<div class="sb">${szeneBild('sterne')}</div><div class="brief">${sicher(INHALT.brief)}<br><button class="knopf voll">${Ton.hat('geheim') ? 'Fritz anhören' : 'Ich liebe dich auch'}</button></div>`; s.hidden = false; s.onkeydown = null;
      let gehoert = !Ton.hat('geheim'), ab = 0, pause = 0; const spiele = () => { ab = Date.now(); clearTimeout(pause); Ton.start(); Ton.musikPause = true; Ton.sag('geheim', { vorrang: true, immer: true }).then(d => { pause = setTimeout(() => { Ton.musikPause = false; }, d * 1000); }); };
      s.onclick = async e => { const b = e.target.closest('.knopf'); if (!b || Date.now() - ab < 1200) return; if (!gehoert || b.dataset.nochmal) { gehoert = true; spiele(); if (!b.dataset.nochmal) { b.textContent = 'Ich liebe dich auch'; b.insertAdjacentHTML('beforebegin', '<button class="knopf hell voll" data-nochmal="1" style="margin-bottom:10px">Nochmal hören</button>'); } return; } clearTimeout(pause); Ton.musikPause = false; s.hidden = true; s.innerHTML = ''; Z.briefGelesen = true; momentePruefen(); Speicher.sichern(); FX.herzen(14); sprich('froh', { vorrang: true }); ok(); };
    });
  },
};

/* ---------- Einstellungen ---------- */
const Mehr = {
  zeig() {
    const s = (k, t, p = '') => `<div class="zeile"><div><b id="o-${k}">${t}</b>${p ? `<p>${p}</p>` : ''}</div><button class="schalter" role="switch" aria-labelledby="o-${k}" aria-checked="${!!Z.opt[k]}" data-a="opt" data-x="${k}"></button></div>`;
    const l = INHALT.unserLied;
    Blatt.auf('Mehr', s('stimme', 'Fritz’ Stimme') + s('ton', 'Geräusche') + s('musik', 'Klaviermusik') + s('stumm', 'Ton trotz Stummschalter', 'Hält andere Musik an, solange das Spiel läuft.') +
      (l && l.titel ? `<h3 class="zwi">Unser Lied</h3><div class="zeile"><div><b>${sicher(l.titel)}</b><p>Öffnet Apple Music.</p></div><a class="knopf klein" href="${sicher(l.link)}" target="_blank" rel="noopener">Anhören</a></div>` : '') +
      `<h3 class="zwi">Spielstand</h3><div class="zeile"><div><b>Sicherung</b><p>Liegt nur auf diesem Handy. Kopier den Code ab und zu in deine Notizen.</p></div><button class="knopf klein" data-a="sichern">Kopieren</button></div>
      <textarea id="code" rows="3" placeholder="Code zum Wiederherstellen hier einfügen" aria-label="Sicherungscode"></textarea><div style="display:flex;gap:8px;margin-top:10px"><button class="knopf klein hell" data-a="laden2">Wiederherstellen</button><button class="knopf klein hell" data-a="reset" style="color:var(--rotd)">Neu anfangen</button></div>${speicherGeht ? '' : '<p style="margin-top:12px;color:var(--rotd)">Achtung: Dieses Fenster darf gerade nichts speichern. Öffne das Spiel vom Home-Bildschirm.</p>'}`, { n: 'mehr' });
  },
  async sichern() { const c = Speicher.code(); try { await navigator.clipboard.writeText(c); HUD.toast('Code kopiert', 'haken'); } catch (e) { const t = $('#code'); if (!t) return HUD.toast('Das Kopieren hat nicht geklappt. Versuch es noch mal.'); t.value = c; t.select(); HUD.toast('Code steht im Feld'); } },
  async laden() { const c = ($('#code') || {}).value || ''; if (!c.trim()) return HUD.toast('Erst den Code einfügen'); try { JSON.parse(decodeURIComponent(escape(atob(c.trim())))); } catch (e) { Ton.fx.schlecht(); return HUD.toast('Der Code ist unvollständig'); } if (await Meldung.zeig({ titel: 'Spielstand ersetzen?', text: 'Der jetzige Stand geht dabei verloren.', knoepfe: [['ja', 'Ersetzen', 'rot'], ['nein', 'Abbrechen', 'hell']] }) === 'ja') try { Speicher.ausCode(c); location.reload(); } catch (e) { HUD.toast('Der Code passt nicht'); } },
  async reset() { if (await Meldung.zeig({ titel: 'Wirklich neu anfangen?', text: 'Level, Münzen und Album sind dann weg.', knoepfe: [['nein', 'Lieber nicht'], ['ja', 'Alles löschen', 'rot']] }) === 'ja') { Z = neuerStand(); Speicher.n = 0; Speicher.sichern(); location.reload(); } },
};
const WERTTIPP = { hunger: 'In der Küche füttern', durst: 'In der Küche etwas zu trinken geben', sauber: 'Im Bad schrubben und abduschen', energie: 'Im Schlafzimmer Licht aus', spass: 'Kraulen oder etwas spielen', gesund: 'Satt, sauber und nicht durstig halten, sonst Apotheke' };
const AKTION = {
  zu: () => Blatt.zu(), raum: x => Raum.geh(x), laden: () => Laden.zeig(), ladenTab: x => Laden.zeig(x, 1), kauf: x => Laden.kauf(x),
  aufgaben: () => Aufgaben.zeig(), lohn: x => Aufgaben.lohn(+x), bonus: () => Aufgaben.bonus(), geschenk: () => Aufgaben.geschenk(),
  album: () => Album.zeig(), albumTab: x => Album.zeig(x, 1), sticker: x => Album.sticker(x), albumLohn: () => Album.lohn(),
  karte: () => Geschichte.karte(), kapitel: () => Geschichte.spiel(Z.kapitel), nochmal: x => Geschichte.spiel(+x), besuch: x => { Blatt.zu(); Raum.geh('ort:' + x); }, brief: () => { Blatt.zu(); Geschichte.brief(); },
  mehr: () => Mehr.zeig(), opt: x => { Z.opt[x] = !Z.opt[x]; Ton.stumm(); Ton.musikAn(); if (!Z.opt.stimme) Ton.schweig(); Speicher.sichern(); Mehr.zeig(); }, sichern: () => Mehr.sichern(), laden2: () => Mehr.laden(), reset: () => Mehr.reset(),
  wertInfo: x => HUD.toast(`${WERTE[x]} ${Math.round(Z.w[x])} von 100.${reicht(x) || ` ${WERTTIPP[x]}.`}`, x),
  levelInfo: () => HUD.toast(Z.level >= MAX_LEVEL ? 'Höchstes Level erreicht' : `Noch ${xpFuer(Z.level) - Z.xp} Punkte bis Level ${Z.level + 1}`),
  kochen: () => Kochen.zeig(), rezept: x => Kochen.los(x), licht: () => Raum.licht(), nachricht: () => Aufgaben.zeig(), spiel: x => Spiele.start(x), schrankTab: x => { Schrank.tab = x; Raum.schale(); }, trage: x => Schrank.trage(x),
  suchen: () => Raum.suchen(), heim: () => Raum.geh('spiel'), kuss: () => Raum.kuss(), ansehen: () => { const g = INHALT.geschichte.findIndex(g => 'ort:' + g.id === Raum.id); Geschichte.spiel(g); },
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b || !AKTION[b.dataset.a]) { if (e.target.id === 'blatt') Blatt.zu(); return; }
  if (b.dataset.zog) { delete b.dataset.zog; return; }
  Ton.start(); Ton.fx.tipp(); AKTION[b.dataset.a](b.dataset.x);
});
