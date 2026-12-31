/* Räume und alles, was man dort mit Fritz machen kann */
const Hund = {
  zeig() { const h = $('#hund'); h.hidden = !Z.hund; if (Z.hund && !h.innerHTML) h.innerHTML = HUNDSVG; h.setAttribute('aria-label', Z.hund || ''); },
  tipp() { Ton.sag(wahl(['wuff-1', 'wuff-2']), { tempo: 1.6, fremd: true }); const r = $('#hund').getBoundingClientRect(); FX.herzen(2, r.left + r.width / 2, r.top); $('#hund svg').animate([{ translate: '0 0' }, { translate: '0 -26px' }, { translate: '0 0' }], { duration: 380 }); plus('spass', 1); ereignis('hundtipp'); if (Math.random() < .25) Blase.sag(sicher(`${Z.hund} mag dich mehr als mich.`)); },
};
const Schrank = {
  tab: 'oben', FACH: { oben: ['Oben', ['oben']], unten: ['Hose', ['unten']], schuhe: ['Schuhe', ['schuhe']], kopf: ['Kopf', ['hut', 'brille']], haare: ['Haar, Bart', ['haare', 'bart']], extra: ['Extras', ['guertel', 'uhr']] }, WEG: ['hut', 'brille', 'guertel', 'uhr'],
  trage(id, still) { const k = kleidVon(id), t = k.teil; if (Z.outfit[t] === id) { if (this.WEG.includes(t)) Z.outfit[t] = null; else return; } else Z.outfit[t] = id; ereignis('umziehen'); Fritz.bauen(); Fritz.hops(5); Ton.fx.wusch(); Speicher.sichern(); if (!still && Raum.id === 'schrank') Raum.schale(); },
};
const Kochen = {
  an: false,
  zeig() {
    spruch('kochen'); const l = INHALT.essen.filter(e => e.ab <= Z.level && !['apfel', 'banane', 'gold'].includes(e.id));
    Blatt.auf('Kochen', `<p style="margin:0 4px 12px;font-weight:500">Zutaten kosten nur die Hälfte. Triff dreimal den grünen Bereich, dann gibt es drei Portionen.</p><div class="gitter">${l.map(e => `<button class="ware" data-a="rezept" data-x="${e.id}">${ding(e.id)}<span>${sicher(e.name)}</span>${preisSchild(Math.ceil(e.preis / 2))}</button>`).join('')}</div>`, { geld: 1, n: 'kochen' });
  },
  los(id) {
    const e = essenVon(id), p = Math.ceil(e.preis / 2); if (Z.muenzen < p) { Ton.fx.schlecht(); return HUD.toast('Dafür fehlen noch ' + (p - Z.muenzen) + ' Münzen'); } muenzen(-p);
    if (this.an) this.stopp(); const lauf = this.lauf = (this.lauf || 0) + 1; this.an = true; this.e = e; this.runde = 0; this.treffer = 0; const S3 = ['Schneiden', 'Rühren', 'Braten'];
    Blatt.auf('Kochen', `<div style="display:grid;gap:16px;justify-items:center;padding:4px 0 10px">${ding(id, 120)}<h3 id="kschritt" style="font-size:24px;font-weight:800"></h3><div class="leiste"><i class="ziel"></i><i class="zeiger"></i></div><p id="khilf" style="min-height:24px"></p><button class="knopf voll" id="ktipp" style="min-height:64px;font-size:22px">Jetzt</button></div>`, { n: 'kochtopf' });
    let t = 0, letzt = performance.now(), z0 = 0, zb = 26, tempo = 1, fest = false;
    const neu = () => { z0 = zufall(14, 60); zb = 25 - this.runde * 4; tempo = .85 + this.runde * .22; $('#kschritt').textContent = `${this.runde + 1}. ${S3[this.runde]}`; $('#khilf').textContent = ''; if (this.runde === this.helf) { tempo *= 1.5; $('#khilf').textContent = 'Fritz hilft. Es geht schneller, aber nicht besser.'; } const q = $('.leiste .ziel'); q.style.left = z0 + '%'; q.style.width = zb + '%'; fest = false; };
    this.helf = Math.floor(Math.random() * 4); neu();
    const b = now => { if (!this.an || lauf !== this.lauf) return; if (!$('.zeiger')) return this.stopp(); const dt = klemm((now - letzt) / 1000, .001, .05); letzt = now; if (!fest) { t += dt * tempo; this.pos = 50 - 50 * Math.cos(t * 2.900); $('.zeiger').style.left = this.pos + '%'; } requestAnimationFrame(b); }; requestAnimationFrame(b);
    $('#ktipp').onclick = async () => { if (fest) return; fest = true; const ok = this.pos >= z0 - 1.500 && this.pos <= z0 + zb + 1.500; ok ? Ton.fx.gut() : Ton.fx.schlecht(); this.treffer += ok; $('#khilf').textContent = ok ? 'Perfekt' : 'Knapp daneben'; await warte(620); if (!this.an || lauf !== this.lauf) return; if (!$('#kschritt')) return this.stopp(); if (++this.runde < 3) neu(); else this.fertig(); };
  },
  stopp() { if (!this.an) return; this.an = false; this.gib(1); HUD.toast('Fritz hat fertig gekocht: 1 Portion', 'kueche'); },
  gib(n) { Z.vorrat[this.e.id] = (Z.vorrat[this.e.id] || 0) + n; Speicher.sichern(); },
  async fertig() {
    this.an = false; const n = this.treffer, e = this.e; ereignis('kochen'); if (n === 3) ereignis('sternekueche'); xp(8 + n * 6); plus('spass', 5);
    if (n) { this.gib(n); Ton.fx.gut(); } else { ereignis('angebrannt'); Ton.sag('verloren', { vorrang: true }); }
    await Meldung.zeig({ bild: ding(n ? e.id : 'angebrannt', 110), titel: n === 3 ? 'Sterneküche' : n ? 'Kann man essen' : 'Angebrannt', text: n ? `${n} ${n === 1 ? 'Portion' : 'Portionen'} ${sicher(e.name)}.` : sicher(wahl(INHALT.sprueche.angebrannt)), knoepfe: [['ok', 'Fertig']] }); Blatt.zu();
  },
};

const Raum = {
  id: 'kueche', schaum: [], bait: null,
  geh(id) {
    if (id !== 'schlaf' && Z.schlaeft) this.wecken(true);
    if (id !== this.id) Ton.fx.wusch();
    this.id = id; this.schaum = []; this.spuel = 0; this.schwammWeg = false; $('#dinge').innerHTML = '';
    const ort = id.startsWith('ort:') && INHALT.geschichte.find(g => 'ort:' + g.id === id);
    $('#kulisse').innerHTML = ort ? szeneBild(ort.szene) : raumBild(id);
    document.querySelectorAll('.nav').forEach(n => n.setAttribute('aria-current', n.dataset.x === id));
    $('#app').classList.toggle('schlaf', Z.schlaeft); this.schale(); this.socken(); if (id === 'spiel') Ball.bauen(); else Ball.weg();
    if (id === 'bad' && Z.w.sauber < 85 && Math.random() < .22) this.schwammKlau();
    if (Z.hund && Math.random() < .6) $('#hund').classList.toggle('rechts');
    HUD.punkte();
  },
  schale() {
    const s = $('#schale'), id = this.id, st = (a, x, b, t, o = '') => `<button class="stueck ${o}" data-a="${a}" data-x="${x}">${b}<span>${t}</span></button>`; let h = '';
    if (id === 'kueche') { h = st('kochen', '', ding('topf'), 'Kochen', 'an') + [essenVon('wasser'), ...KUECHE.filter(e => Z.vorrat[e.id] > 0)].map(e => `<button class="stueck" data-zieh="essen" data-id="${e.id}" aria-label="${sicher(e.name)}">${ding(e.id)}<span>${sicher(e.name)}</span>${e.id === 'wasser' ? '' : `<b>${Z.vorrat[e.id]}</b>`}</button>`).join('') + `<button class="stueck" data-a="ladenTab" data-x="essen">${ding('muenze')}<span>Einkaufen</span></button>`; }
    else if (id === 'bad') h = `<div class="tatzen"><button class="stueck breit fest ${this.schwammWeg ? 'weg' : ''}" data-zieh="schwamm">${ding('schwamm')}<span>Schrubben</span></button><button class="stueck breit fest" data-zieh="dusche">${ding('dusche')}<span>Abduschen</span></button></div>`;
    else if (id === 'schlaf') h = `<div class="tatzen"><button class="knopf ${Z.schlaeft ? 'gelb' : ''}" data-a="licht" style="min-height:64px;font-size:20px">${Z.schlaeft ? 'Licht an' : 'Licht aus'}</button><button class="knopf hell" data-a="nachricht" style="min-height:64px">${SYM.brief} Heute</button></div>`;
    else if (id === 'spiel') h = st('zufallsspiel', '', ding('wuerfel'), 'Langeweile?', 'breit an') + st('duell', '', fritzSVG({ nurKopf: 1, mimik: Duell.heute().geschafft ? 'beleidigt' : 'frech' }), Duell.heute().geschafft ? 'Gewonnen' : 'Duell', 'breit' + (Duell.heute().geschafft ? '' : ' an')) + Object.entries(INHALT.spiele).map(([k, x]) => st(x.ab > Z.level ? 'spielZu' : 'spiel', k, Spiele.bild(k) + (MEDAILLEN.stufe(k) ? `<i class="md">${MEDAILLEN.bild(MEDAILLEN.stufe(k), 30)}</i>` : ''), x.ab > Z.level ? 'ab Level ' + x.ab : x.name, 'breit ' + (x.ab > Z.level ? 'zu' : ''))).join('');
    else if (id === 'apotheke') h = `<button class="stueck an" data-zieh="medizin" data-id="kuss">${ding('kuss')}<span>Kuss</span></button>` + INHALT.medizin.filter(m => Z.medizin[m.id] > 0).map(m => `<button class="stueck" data-zieh="medizin" data-id="${m.id}">${ding(m.id)}<span>${m.name}</span><b>${Z.medizin[m.id]}</b></button>`).join('') + `<button class="stueck" data-a="ladenTab" data-x="medizin">${ding('muenze')}<span>Einkaufen</span></button>`;
    else if (id === 'schrank') h = `<div style="display:grid;grid-template-columns:repeat(3,auto);gap:5px;flex:none">${Object.entries(Schrank.FACH).map(([k, [t]]) => `<button class="knopf klein ${Schrank.tab === k ? '' : 'hell'}" style="box-shadow:none;min-height:44px;padding-inline:10px" data-a="schrankTab" data-x="${k}">${t}</button>`).join('')}</div>` + INHALT.kleidung.filter(k => Schrank.FACH[Schrank.tab][1].includes(k.teil) && Z.besitz.includes(k.id)).map(k => st('trage', k.id, kleidBild(k), sicher(k.name), Z.outfit[k.teil] === k.id ? 'an' : '')).join('') + `<button class="stueck" data-a="ladenTab" data-x="kleid">${ding('muenze')}<span>Neue Sachen</span></button>`;
    else { const o = id.slice(4), da = Z.tag.orte[o]; h = `<div class="tatzen"><button class="knopf ${da ? '' : 'gelb'}" data-a="suchen" ${da ? 'disabled' : ''} style="min-height:60px">${SYM.lupe} ${da ? 'Morgen wieder' : 'Umschauen'}</button><button class="knopf hell" data-a="heim" style="min-height:60px">Nach Hause</button></div>`; }
    const alt = s.dataset.r === id ? s.scrollLeft : 0; s.innerHTML = h; s.dataset.r = id; s.scrollLeft = alt;
  },
  /* ----- Küche ----- */
  async fuettern(id) {
    const e = essenVon(id), trinkt = INHALT.trinken.includes(e); if ((!Z.vorrat[id] && id !== 'wasser') || this.isst) return; if (Z.schlaeft) return;
    if (trinkt && Z.w.durst >= 97) { spruch('voll'); Fritz.zeig('eklig', 1200); return Ton.fx.schlecht(); }
    if (!trinkt && Z.w.hunger >= 97) { spruch('satt'); Fritz.zeig('eklig', 1200); return Ton.fx.schlecht(); }
    this.isst = true; if (id !== 'wasser' && --Z.vorrat[id] <= 0) delete Z.vorrat[id]; this.schale(); const wert = trinkt ? 'durst' : 'hunger', alt = Z.w[wert];
    Fritz.zeig('essen', 1700); for (let i = 0; i < 3; i++) { trinkt ? Ton.fx.schluck(i) : (Ton.fx.biss(), FX.kruemel()); await warte(330); }
    plus('hunger', e.satt || 0); plus('durst', e.durst || 0); plus('spass', e.spass || 0); plus('gesund', e.gesund || 0); plus('energie', e.energie || 0); if (!trinkt) plus('sauber', -2.500);
    FX.zahl('+' + Math.round(Z.w[wert] - alt)); if (e.liebling) FX.herzen(5); insAlbum('e-' + id, e.name);
    if (Z.beleidigt > Date.now()) { Z.beleidigt = 0; } ereignis(trinkt ? 'trinken' : 'fuettern'); if (e.liebling) ereignis('liebling'); xp(trinkt ? 4 : 5 + e.satt / 5); HUD.neu(); this.isst = false;
    if (!trinkt && (Math.random() < .6 || e.liebling)) sprich('essen'); if (id === 'gold') { FX.konfetti(); Fritz.jubel(); } levelFeiern();
  },
  /* ----- Apotheke ----- */
  medizin(id) {
    if (id === 'kuss') return this.kuss(); const m = medizinVon(id); if (!Z.medizin[id]) return;
    if (Z.w.gesund >= 99 && !Z.krank) { Blase.sag('Ich bin doch gar nicht krank.'); return; }
    if (--Z.medizin[id] <= 0) delete Z.medizin[id]; const war = Z.krank; plus('gesund', m.gesund); plus('energie', m.energie || 0); Ton.fx.plopp(); FX.zahl('+' + m.gesund);
    if (m.bitter) { Fritz.zeig('eklig', 1800); sprich('medizin', { vorrang: true }); } else { Fritz.zeig('froh', 1500); FX.herzen(3); } ereignis('medizin'); xp(10); this.gesundet(war); this.schale(); HUD.neu(); levelFeiern();
  },
  kuss() { const t = Date.now(); if (t - (this.kussT || 0) < 1500) return; this.kussT = t; const war = Z.krank; plus('gesund', 4); plus('spass', 2); FX.herzen(6); Fritz.zeig('kraulen', 1500); if (Ton.hat('kuss')) sprich('kuss', { vorrang: true }); else { Ton.fx.plopp(); sprich('kichern'); } ereignis('kuss'); this.gesundet(war); HUD.neu(); },
  gesundet(war) { if (Z.w.gesund >= 65) Z.krank = false; if (war && !Z.krank) { FX.konfetti(24); Fritz.jubel(); sprich('gewonnen', { vorrang: true }); HUD.toast('Fritz ist wieder gesund', 'gesund'); ereignis('geheilt'); xp(25); } HUD.punkte(); },
  /* ----- Bad ----- */
  schwammKlau() { this.schwammWeg = true; this.schale(); const e = el(`<div class="fx" id="klau" style="left:50%;transform:translateX(-50%) rotate(-12deg)">${ding('schwamm', 74)}</div>`); $('#dinge').append(e); const r = $('#fritz').getBoundingClientRect(), a = $('#app').getBoundingClientRect(); e.style.top = r.top - a.top - 14 + 'px'; Fritz.zeig('frech', 4000); setTimeout(() => { if (this.schwammWeg) spruch('schwamm'); }, 500); },
  schwammZurueck() { this.schwammWeg = false; const e = $('#klau'); if (e) e.animate([{}, { translate: '0 300px', rotate: '200deg' }], { duration: 480, easing: 'ease-in' }).onfinish = () => e.remove(); muenzen(3); sprich('immer-recht', { vorrang: true }); ereignis('ragebait'); this.schale(); },
  schrubb(x, y, d) {
    this.sd = (this.sd || 0) + d; if (this.sd < 34) return; this.sd = 0; Ton.fx.blase(); if (Z.w.sauber < 72) plus('sauber', 1.700); Fritz.zeig('kraulen', 500);
    if (this.schaum.length < 24) { const a = $('#app').getBoundingClientRect(), g = zufall(28, 58), e = el(`<i class="schaum" style="width:${g}px;height:${g}px;left:${x - a.left - g / 2 + zufall(-14, 14)}px;top:${y - a.top - g / 2 + zufall(-14, 14)}px"></i>`); $('#dinge').append(e); this.schaum.push({ e, x, y }); this.spuel = 0; } HUD.neu();
  },
  brause(x, y) {
    if (Math.random() < .3) Ton.fx.wasser(); for (let i = 0; i < 2; i++) FX.flieg('<svg width="6" height="16"><rect width="5" height="15" rx="2.5" fill="#6fc6f2"/></svg>', x + zufall(-24, 24), y + 30, { dx: 0, dy: 110, ms: 420, s: 1 });
    const vor = this.schaum.length; this.schaum = this.schaum.filter(s => { if (Math.abs(s.x - x) < 58 && s.y > y - 20) { s.e.animate([{}, { transform: 'translateY(130px) scale(.2)', opacity: 0 }], { duration: 380 }).onfinish = () => s.e.remove(); this.spuel++; return false; } return true; });
    if (vor !== this.schaum.length && !this.singt) { this.singt = true; sprich('duschen').then(d => setTimeout(() => { this.singt = false; }, Math.max(4000, d * 1000 + 2500))); }
    if (vor && !this.schaum.length && this.spuel >= 7) { this.spuel = 0; const war = Z.w.sauber; plus('sauber', 100); FX.zahl('Blitzsauber'); FX.herzen(5); if (war < 88) ereignis('waschen'); xp(war < 88 ? 22 : 6); plus('spass', 4); Fritz.jubel(); Ton.fx.gut(); HUD.neu(); levelFeiern(); }
  },
  /* ----- Schlafzimmer ----- */
  licht() { Ton.fx.schalter(); if (Z.schlaeft) return this.wecken(); Z.schlaeft = true; Z.schlafStart = Z.w.energie; Z.schlafZeit = Date.now(); this.wach = false; $('#app').classList.add('schlaf'); this.schale(); this.bait = null; Fritz.kurz = null; Ton.sag('gaehnen', { vorrang: true }).then(d => setTimeout(() => { if (Z.schlaeft) sprich('gute-nacht', { vorrang: true }); }, d * 1000 + 200)); this.schnarch = performance.now() + 9000; ereignis('schlafen'); Speicher.sichern(); },
  wecken(still) { const g = Z.w.energie - (Z.schlafStart || 0); Z.schlaeft = false; Ton.schweig(); $('#app').classList.remove('schlaf'); if (g > 15 || Date.now() - (Z.schlafZeit || Date.now()) > 144e5) { xp(20); ereignis('ausgeschlafen'); } if (!still) { this.schale(); Z.w.energie < 40 ? (Fritz.zeig('muede', 2500), sprich('gaehnen', { vorrang: true })) : (Fritz.jubel(900), (Unterwegs.traum(), 0) || sprich('guten-morgen', { vorrang: true })); levelFeiern(); } Speicher.sichern(); },
  /* ----- Orte ----- */
  async suchen() {
    const o = this.id.slice(4); if (Z.tag.orte[o]) return; Z.tag.orte[o] = 1; this.schale(); Ton.fx.wusch(); Fritz.zeig('staunen', 1500);
    const topf = INHALT.funde.filter(f => f.ort === o).flatMap(f => Array([0, 50, 30, 14, 5][f.selten]).fill(f)), f = wahl(topf), neu = !Z.album[f.id]; await warte(900);
    Z.funde[f.id] = (Z.funde[f.id] || 0) + 1; if (neu) { Z.album[f.id] = Date.now(); xp(20 * f.selten); } const geld = neu ? 10 * f.selten : 6 * f.selten; muenzen(geld); ereignis('fund'); f.selten >= 3 ? (Ton.fx.selten(), FX.konfetti()) : Ton.fx.gut();
    await Meldung.zeig({ bild: `<div class="sticker selten${f.selten}" style="width:150px">${ding(f.id)}</div>`, titel: sicher(f.name), text: `${sicher(f.text)}<br>${['', 'Häufig', 'Ungewöhnlich', 'Selten', 'Sehr selten'][f.selten]}, plus ${geld} Münzen${neu ? '' : ` (${Z.funde[f.id]}x gefunden)`}`, knoepfe: [['ok', 'Einpacken']] }); levelFeiern();
  },
  socken() {
    document.querySelectorAll('.sockeb').forEach(e => e.remove()); if (!RAUM[this.id]) return;
    for (let i = 0; i < Z.socken; i++) { if (i && Math.random() < .5) continue; const e = el(`<button class="sockeb" aria-label="Socke aufheben" style="left:${Z.hund && !$('#hund').classList.contains('rechts') ? zufall(68, 84) : zufall(3, 16)}%;bottom:calc(var(--su) + ${182 + i * 34 + zufall(0, 14)}px);rotate:${zufall(-70, 70)}deg">${ding('socke', 46)}</button>`); e.onclick = ev => { ev.stopPropagation(); if (e.weg) return; e.weg = 1; Ton.fx.plopp(); Z.socken = Math.max(0, Z.socken - 1); const r = e.getBoundingClientRect(); FX.zahl('+3', r.left + 20, r.top); e.remove(); muenzen(3); xp(3); ereignis('socke'); if (Math.random() < .3) spruch('socken'); }; $('#dinge').append(e); }
  },
};
AKTION.spielZu = x => { Ton.fx.schlecht(); HUD.toast(`${INHALT.spiele[x].name} gibt es ab Level ${INHALT.spiele[x].ab}`, 'schloss'); };

/* ---------- Ball im Spielzimmer: hochhalten ---------- */
const Ball = {
  bauen() { this.weg(); const a = $('#app'); this.b = el(`<button id="ballb" aria-label="Ball">${ding('ball', 64)}</button>`); $('#dinge').append(this.b); this.x = a.clientWidth * .82; this.y = a.clientHeight - 270; this.vx = this.vy = 0; this.serie = 0; this.b.onpointerdown = e => { e.stopPropagation(); Ton.start(); this.kick(e); }; },
  weg() { if (this.b) this.b.remove(); this.b = null; },
  kick(e) { const r = this.b.getBoundingClientRect(); this.vy = -zufall(560, 680); this.vx = (r.left + 32 - e.clientX) * 7 + zufall(-60, 60); this.serie++; Ton.fx.kick(); ereignis('ball'); plus('spass', .7); if (this.serie > 1) FX.zahl(this.serie, r.left + 32, r.top); if (this.serie > (Z.rekord.ball || 0)) Z.rekord.ball = this.serie; inEinerRunde('ball', this.serie); if (this.serie % 10 === 0) { muenzen(5); xp(6); Fritz.jubel(900); } HUD.neu(); },
  bild(dt) {
    if (!this.b) return; const a = $('#app'), w = a.clientWidth, bod = a.clientHeight - 262; this.vy += 1150 * dt; this.x += this.vx * dt; this.y += this.vy * dt;
    if (this.x < 0) { this.x = 0; this.vx = Math.abs(this.vx) * .8; } if (this.x > w - 64) { this.x = w - 64; this.vx = -Math.abs(this.vx) * .8; }
    if (this.y > bod) { this.y = bod; if (this.vy > 90) Ton.ton(120, .06, { laut: .1 }); this.vy *= -.52; this.vx *= .8; if (Math.abs(this.vy) < 50) { this.vy = 0; } if (this.serie > 4) HUD.toast(`${this.serie}x hochgehalten`); this.serie = 0; }
    this.b.style.transform = `translate(${this.x}px,${this.y}px) rotate(${this.x * 2}deg)`; if (Math.abs(this.vx) + Math.abs(this.vy) > 60 && !Fritz.finger) { const r = a.getBoundingClientRect(); Fritz.schauZu(r.left + this.x + 32, r.top + this.y + 32); }
  },
};

/* ---------- Berühren, Ziehen, Wischen ---------- */
const Finger = {
  init() {
    const f = $('#fritz'), b = $('#buehne'); let s = null;
    document.addEventListener('pointermove', e => { if (!Start.drin) return; if (Fritz.finger || e.pointerType === 'mouse') Fritz.schauZu(e.clientX, e.clientY); }, { passive: true });
    document.addEventListener('pointerdown', e => { Ton.start(); Fritz.finger = true; if (Fritz.wurzel) Fritz.schauZu(e.clientX, e.clientY); }, { passive: true });
    const los = () => { Fritz.finger = false; }; document.addEventListener('pointerup', los); document.addEventListener('pointercancel', los);
    f.addEventListener('pointerdown', e => { s = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, weg: 0, summe: 0, fritz: 1 }; try { f.setPointerCapture(e.pointerId); } catch (_) {} });
    f.addEventListener('pointermove', e => { if (!s || !s.fritz) return; const d = Math.hypot(e.clientX - s.lx, e.clientY - s.ly); s.lx = e.clientX; s.ly = e.clientY; s.weg += d; s.summe += d; Fritz.drehZiel = klemm((e.clientX - s.x) * .06, -9, 9); if (s.weg > 24 && !Z.schlaeft) { if (Fritz.mimik !== 'x') Fritz.zeig('kraulen', 450); if (s.summe > 260) { s.summe = 0; Finger.kraulen(e.clientX, e.clientY); } } });
    const ende = e => { Fritz.drehZiel = 0; if (s && s.fritz && s.weg < 14 && e.type === 'pointerup') Finger.tipp(); s = null; }; f.addEventListener('pointerup', ende); f.addEventListener('pointercancel', ende);
    let w = null; b.addEventListener('pointerdown', e => { if (e.target.closest('#fritz,#hund,button')) return; w = [e.clientX, e.clientY]; });
    b.addEventListener('pointerup', e => { if (!w) return; const dx = e.clientX - w[0], dy = e.clientY - w[1]; w = null; if (Math.abs(dx) < 55 || Math.abs(dx) < Math.abs(dy) * 1.300 || !RAUM[Raum.id]) return; const l = Object.keys(RAUM), i = l.indexOf(Raum.id) + (dx < 0 ? 1 : -1); Raum.geh(l[(i + l.length) % l.length]); });
    $('#hund').onclick = () => Hund.tipp(); $('#schale').addEventListener('pointerdown', e => { const t = e.target.closest('[data-zieh]'); if (t) Finger.zieh(t, e); });
  },
  zeiten: [],
  tipp() {
    const t = Date.now(); if (Z.schlaeft) { Ton.sag('schnarchen'); Fritz.quetsch = .05; return; } if (Raum.schwammWeg) return Raum.schwammZurueck();
    Fritz.quetsch = .09; Fritz.hops(5);
    if (Raum.bait) { Raum.bait.n++; Ton.fx.plopp(); if (Raum.bait.n >= 3) { Raum.bait = null; muenzen(5); xp(8); Fritz.zeig('beleidigt', 700); setTimeout(() => sprich('immer-recht', { vorrang: true }), 350); ereignis('ragebait'); } else Blase.sag(`${sicher(wahl(['Nö.', 'Trotzdem.', 'Ich bleib dabei.', 'Beweis es.']))}<small>Noch ${3 - Raum.bait.n}x stupsen</small>`, 4000, 'bait'); return; }
    this.zeiten = this.zeiten.filter(x => t - x < 3200).concat(t);
    if (Z.beleidigt > t) { Ton.sag('beleidigt'); return spruch('beleidigt'); }
    if (this.zeiten.length >= 8) { this.zeiten = []; Z.beleidigt = t + 90000; sprich('beleidigt', { vorrang: true }); ereignis('beleidigt'); return; }
    sprich(wahl(['wuff-1', 'wuff-2', 'wuff-3']), { vorrang: true, ms: 900 }); ereignis('wuff'); if (this.zeiten.length === 1) { plus('spass', .5); xp(1); }
  },
  kraulen(x, y) { FX.herzen(3, x, y - 20); plus('spass', 2); if (Z.beleidigt > Date.now()) { Z.beleidigt = 0; Blase.sag('Na gut. Bin wieder lieb.'); } else if (Math.random() < .35) sprich('kichern'); const t = Date.now(); if (t - (this.kt || 0) > 2500) { this.kt = t; xp(3); } ereignis('kraulen'); HUD.neu(); levelFeiern(); },
  zieh(t, e) {
    const art = t.dataset.zieh, id = t.dataset.id; if (art === 'schwamm' && Raum.schwammWeg) { spruch('schwamm'); return; }
    const x0 = e.clientX, y0 = e.clientY, sofort = art === 'schwamm' || art === 'dusche'; let g = null, lx = x0, ly = y0, aktiv = false, takt;
    const start = () => { aktiv = true; g = el(`<div class="gezogen">${ding(id || art, 78)}</div>`); document.body.append(g); t.style.opacity = .4; Ton.fx.plopp(); if (art === 'dusche') takt = setInterval(() => Raum.brause(lx, ly), 90); };
    const beiFritz = (x, y, r = 0) => { const q = $('#fritz').getBoundingClientRect(); return x > q.left - r && x < q.right + r && y > q.top - r && y < q.bottom + r; };
    const m = ev => { if (ev.pointerId !== e.pointerId) return; const d = Math.hypot(ev.clientX - lx, ev.clientY - ly); if (!aktiv) { if (sofort ? Math.hypot(ev.clientX - x0, ev.clientY - y0) > 4 : y0 - ev.clientY > 12) start(); else return; } lx = ev.clientX; ly = ev.clientY; g.style.left = lx + 'px'; g.style.top = ly - (sofort ? 14 : 26) + 'px'; if (sofort && art === 'schwamm' && beiFritz(lx, ly)) Raum.schrubb(lx, ly, d); if (!sofort) { const [mx, my] = Fritz.mundPunkt(); Fritz.schnappt = !Z.schlaeft && Math.hypot(lx - mx, ly - my) < 120; } };
    const aus = ev => { if (ev.pointerId !== e.pointerId) return; removeEventListener('pointermove', m); removeEventListener('pointerup', aus); removeEventListener('pointercancel', aus); clearInterval(takt); Fritz.schnappt = false; t.style.opacity = ''; if (g) g.remove(); const tu = art === 'essen' ? () => Raum.fuettern(id) : art === 'medizin' ? () => Raum.medizin(id) : null;
      if (aktiv) { if (tu && beiFritz(lx, ly, 10)) tu(); } else if (ev.type === 'pointerup' && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 10) { if (tu) { const r = t.getBoundingClientRect(), [mx, my] = Fritz.mundPunkt(), f = el(`<div class="gezogen">${ding(id, 78)}</div>`); document.body.append(f); Fritz.schnappt = true; Ton.fx.wusch(); f.animate([{ left: r.left + 40 + 'px', top: r.top + 40 + 'px' }, { left: (r.left + mx) / 2 + 'px', top: Math.min(r.top, my) - 70 + 'px' }, { left: mx + 'px', top: my + 'px', scale: .5 }], { duration: 430, easing: 'ease-in-out' }).onfinish = () => { f.remove(); Fritz.schnappt = false; tu(); }; } else HUD.toast('Zieh das mit dem Finger über Fritz', 'sauber'); } };
    addEventListener('pointermove', m); addEventListener('pointerup', aus); addEventListener('pointercancel', aus);
  },
};

/* ---------- Von selbst: Sprüche, Rage-Bait, Überraschungen ---------- */
const KAENGURU = `<svg viewBox="0 0 90 100" width="100%"><path d="M8 92Q30 96 44 78" stroke="#a5672a" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M58 34Q72 52 62 74Q60 88 72 92V97H48Q38 94 42 78Q30 66 40 50Z" fill="#b9773a"/><path d="M58 52Q64 62 58 74Q50 72 50 60Z" fill="#e9c79c"/><path d="M60 52L76 58" stroke="#a5672a" stroke-width="6" stroke-linecap="round"/><path d="M56 8Q50-2 48 6L54 22ZM66 6Q64-4 70 2L68 20Z" fill="#b9773a"/><path d="M50 26Q52 14 66 16Q82 22 84 32Q82 38 72 38Q66 44 56 42Q48 38 50 26Z" fill="#b9773a"/><circle cx="66" cy="25" r="3" fill="#222433"/><circle cx="83" cy="31" r="3" fill="#222433"/></svg>`;
const Leben = {
  naechst: 22, selten: 100, zz: 0,
  frei: () => !Blatt.offen() && $('#spiel').hidden && $('#szene').hidden && $('#meldung').hidden && !Fritz.finger && !document.hidden,
  takt(dt) {
    if (!this.frei()) return;
    if (Z.schlaeft) { this.zz -= dt; if (this.zz < 0) { this.zz = 1.500; const r = $('#fritz').getBoundingClientRect(); FX.flieg('<span class="zahl" style="font-size:30px">Z</span>', r.left + r.width * .7, r.top + r.height * .2, { dx: zufall(20, 60), dy: -90, ms: 2300, s: 1.200 }); } if (performance.now() > (Raum.schnarch || 0)) { Raum.schnarch = performance.now() + zufall(6500, 10000); Ton.sag('schnarchen', { laut: .7 }); } if (Z.w.energie >= 99.5 && !this.ausg) { this.ausg = true; HUD.toast('Fritz ist ausgeschlafen', 'energie'); } return; }
    this.ausg = false; this.naechst -= dt; this.selten -= dt;
    if (this.selten < 0) { this.selten = zufall(110, 260); this.besuch(); }
    if (this.naechst < 0) { this.naechst = zufall(28, 60); this.sagt(); }
  },
  sagt() {
    if (Raum.bait || Ton.laeuft) return; const s = stimmung(), r = Math.random();
    if (s === 'hungrig' && r < .5) return sprich('hunger'); if (s === 'muede' && r < .55) { Fritz.zeig('schlaeft', 700); return sprich('gaehnen'); } if (s === 'krank' && r < .6) { Fritz.quetsch = -.08; return sprich('niesen'); } if (s === 'beleidigt' && r < .4) return sprich('beleidigt');
    if (s !== 'gluecklich') return spruch(s);
    if (r < .5) { const v = wahl(INHALT.vonSelbst); Fritz.zeig(v === 'froh' || v === 'vermisst' ? 'kraulen' : 'froh', 2200); return sprich(v); }
    if (r < .76) { Raum.bait = { n: 0 }; const b = Raum.bait; Fritz.zeig('frech', 9000); Blase.sag(`${sicher(wahl(INHALT.rageBait))}<small>3x stupsen, bis er es einsieht</small>`, 14000, 'bait'); setTimeout(() => { if (Raum.bait === b) Raum.bait = null; }, 15000); return; }
    spruch('gluecklich');
  },
  besuch() { // seltene Gäste laufen oder fliegen durchs Bild
    const gold = Math.random() < .45, kg = !gold && Math.random() < .4, e = el(`<button class="fliegt" aria-label="Fangen" style="width:84px;left:0;top:0">${gold ? ding('gold', 72) : kg ? KAENGURU : ding('f-ente', 66)}</button>`), a = $('#app'), w = a.clientWidth, y = gold ? a.clientHeight * .3 : a.clientHeight - 300; $('#dinge').append(e);
    const n = 9, k = Array.from({ length: n * 2 + 1 }, (_, i) => ({ transform: `translate(${-90 + (w + 180) * i / (n * 2)}px,${y + (gold ? Math.sin(i * .8) * 46 : i % 2 ? (kg ? -62 : -12) : 0)}px)` })), an = e.animate(k, { duration: gold ? 7500 : kg ? 6000 : 9500 });
    an.onfinish = () => e.remove(); if (kg || !gold) Fritz.zeig('staunen', 2000);
    e.onpointerdown = ev => { ev.stopPropagation(); if (e.weg) return; e.weg = 1; const r = e.getBoundingClientRect(), g = gold ? Math.round(zufall(20, 45)) : 10; muenzen(g); xp(12); FX.zahl('+' + g, r.left + 40, r.top); gold ? (Ton.fx.selten(), ereignis('goldfang')) : (Ton.fx.gut(), ereignis('gast')); FX.herzen(3, r.left + 40, r.top); e.remove(); };
  },
};
