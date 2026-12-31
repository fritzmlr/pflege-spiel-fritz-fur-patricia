/* Start: Titelbild, Spielschleife, Rückkehr, besondere Tage, Einführung */
const Start = {
  async los() {
    const war = Speicher.laden(), weg = war ? (Date.now() - Z.zuletzt) / 1000 : 0; this.weg = weg; if (weg > 0) zeitVergeht(weg, true); neuerTag();
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (e) {}
    HUD.bauen(); Raum.geh(Z.schlaeft ? 'schlaf' : 'kueche'); Fritz.bauen(); Hund.zeig(); Finger.init(); this.deko(); this.titel(war); this.schleife();
    addEventListener('pagehide', () => Speicher.sichern()); document.addEventListener('visibilitychange', () => { if (document.hidden) { Speicher.sichern(); if (Spiele.an) Spiele.pause(); } else this.zurueck(); });
    document.addEventListener('contextmenu', e => { if (!e.target.closest('textarea,input')) e.preventDefault(); }); document.addEventListener('gesturestart', e => e.preventDefault()); document.addEventListener('dblclick', e => e.preventDefault());
    if ('serviceWorker' in navigator && isSecureContext && !this.rahmen) this.neueVersion();
  },
  // Neue Versionen kommen von selbst an: auf dem Titelbild sofort, sonst beim nächsten Öffnen der App
  neueVersion() {
    const sw = navigator.serviceWorker, hatte = !!sw.controller; let geprueft = Date.now(), weg = 0;
    sw.addEventListener('controllerchange', () => { if (!hatte || this.neu) return; this.neu = true; if (!this.drin && !$('#titel.weg')) this.neuLaden(); });
    sw.register('sw.js').then(r => document.addEventListener('visibilitychange', () => {
      if (document.hidden) { weg = Date.now(); return; }
      if (this.neu && Date.now() - weg > 20000 && $('#spiel').hidden && $('#szene').hidden && !Meldung.offen) return this.neuLaden();
      if (Date.now() - geprueft > 1800000) { geprueft = Date.now(); r.update().catch(() => {}); }
    })).catch(() => {});
  },
  neuLaden() { Speicher.sichern(); location.reload(); },
  rahmen: (() => { try { return window.top !== window; } catch (e) { return true; } })(),
  app: matchMedia('(display-mode: standalone)').matches || navigator.standalone === true,
  titel(war) {
    const t = $('#titel'), ios = /iPhone|iPad|iPod/.test(navigator.userAgent), hinweis = ios && !this.app && !this.rahmen, inApp = /Instagram|FBAN|FBAV|Snapchat|TikTok|musical_ly|BytedanceWebview/i.test(navigator.userAgent);
    t.innerHTML = `<div class="tb">${szeneBild('see')}</div><h1><span>Pet</span>Fritz</h1><div class="tf">${fritzSVG({ mimik: 'gluecklich', arme: [16, -150] })}</div><div class="los"><button class="knopf gelb">${war && Z.intro ? 'Weiter spielen' : 'Los geht’s'}</button></div>`;
    t.onclick = async e => { if (t.classList.contains('weg')) return; Ton.start(); Ton.fx.gut(); if (hinweis && !this.gezeigt) { this.gezeigt = true; const m = $('#meldung'); m.style.zIndex = 60; /* über dem Titelbild */ const w = await Meldung.zeig({ bild: `<svg viewBox="0 0 64 64" width="76" fill="none" stroke="#2b5fd9" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 26H12V58H52V26H44M32 42V6M20 17L32 6L44 17"/></svg>`, titel: inApp ? 'Erst in Safari öffnen' : 'Hol Fritz auf dein Handy', html: this.schritte(inApp), knoepfe: [['ok', 'Mach ich'], ['hier', 'Trotzdem hier spielen', 'hell']] }); m.style.zIndex = ''; if (w === 'ok') { this.gezeigt = false; return; } } t.classList.add('weg'); setTimeout(() => t.remove(), 400); await warte(350); this.begruessen(); };
  },
  // Safari und die installierte App haben getrennte Spielstände, deshalb erst installieren, dann spielen
  schritte(inApp) {
    const l = inApp ? ['Tipp auf die drei Punkte oder auf Teilen.', 'Wähl „In Safari öffnen“ oder „Im Browser öffnen“.', 'Dort geht es weiter.']
      : ['Tipp auf <b>Teilen</b>. Nicht zu sehen? Dann zuerst auf die <b>drei Punkte</b>.', 'Wähl <b>„Zum Home-Bildschirm“</b>. Vielleicht musst du etwas runterscrollen.', 'Tipp auf <b>Hinzufügen</b> und öffne Fritz ab jetzt immer dort.'];
    return `<ol class="schritte">${l.map(x => `<li><span>${x}</span></li>`).join('')}</ol>${inApp ? '' : '<p>Im Browser wäre dein Spielstand später weg.</p>'}`;
  },
  async begruessen() {
    this.drin = true; for (const n of ['hallo', 'vermisst', 'guten-morgen']) Ton.laden(n);
    if (!Z.intro) return this.intro();
    if (Z.schlaeft) { Blase.sag(Z.w.energie >= 99 ? 'Er ist ausgeschlafen. Mach das Licht an.' : `Psst. Er schläft noch. Energie ${Math.round(Z.w.energie)} von 100.`, 3600); }
    else { const h = new Date().getHours(); this.weg > 172800 ? sprich('vermisst', { vorrang: true }) : h >= 5 && h < 11 && this.weg > 14400 ? sprich('guten-morgen', { vorrang: true }) : sprich('hallo', { vorrang: true }); Fritz.jubel(900); FX.herzen(4); }
    await warte(2300); if (!await this.festPruef()) await Unterwegs.pruef(this.weg); await this.ruhe(); levelFeiern();
  },
  // Karten an besonderen Tagen warten, bis kein Spiel, keine Szene und kein Fenster offen ist
  async ruhe() { while (!$('#spiel').hidden || !$('#szene').hidden || Meldung.offen || Blatt.offen() || document.hidden) await warte(600); },
  async festPruef() {
    if (!this.drin || !Z.intro || this.festW || !INHALT.tage[tagMonat()] || Z.feste[heute()]) return false; this.festW = true; await this.ruhe();
    const f = INHALT.tage[tagMonat()], fk = heute(); this.festW = false; if (!f || Z.feste[fk]) return false; await this.fest(f, fk); return true;
  },
  async fest(f, fk) { Z.feste[fk] = 1; let ess = ''; if (f.essen) { Z.vorrat[f.essen] = (Z.vorrat[f.essen] || 0) + 1; ess = ` und ${essenVon(f.essen).name}`; } muenzen(f.muenzen); Speicher.sichern(); Ton.fx.level(); FX.konfetti(70); Raum.schale(); await Meldung.zeig({ bild: ding(f.essen || 'geschenk', 100), titel: sicher(f.titel), text: `${sicher(f.text)}<br>Plus ${f.muenzen} Münzen${ess}.`, knoepfe: [['ok', 'Danke, Maus']] }); sprich('froh', { vorrang: true }); },
  async intro() {
    const warteTipp = (t, sel, ms = 9000) => new Promise(ok => { Blase.sag(t, 60000); const z = zahl(sel), i = setInterval(() => { if (zahl(sel) > z || (ms -= 200) < 0) { clearInterval(i); ok(); } else if ($('#blase').hidden) Blase.sag(t, 60000); /* hat er dazwischengeredet, kommt der Hinweis wieder */ }, 200); });
    Leben.naechst = 90; Fritz.jubel(1400); sprich('hallo', { text: false, vorrang: true }); Blase.sag(sicher(INHALT.begruessung), 5200); FX.herzen(6); await warte(5200);
    await warteTipp('Tipp mich mal an.', 'wuff'); await warte(1300); await warteTipp('Und jetzt kraulen: Finger auf mir hin und her.', 'kraulen', 14000); await warte(1000);
    if (Raum.id !== 'kueche') Raum.geh('kueche'); await warteTipp('Ich hab Hunger. Zieh den Pfannkuchen in meinen Mund.', 'fuettern', 20000); await warte(1800);
    Blase.sag('Unten wechselst du die Räume. Bei dem Zettel links wartet jeden Tag ein Geschenk.', 7000); Z.intro = true; muenzen(40); Speicher.sichern(); HUD.toast('40 Münzen zum Start', 'stern'); HUD.punkte(); await warte(6500); await this.festPruef();
  },
  zurueck() { // App war im Hintergrund
    const s = (Date.now() - Z.zuletzt) / 1000; if (s > 5) zeitVergeht(s, true); const neu = neuerTag(); if (neu) { this.deko(); HUD.punkte(); setTimeout(() => this.festPruef(), 2500); } if (s > 3600 && this.drin && !Z.schlaeft && Leben.frei()) setTimeout(() => sprich(s > 172800 ? 'vermisst' : 'hallo'), 700); if (this.drin) setTimeout(() => Unterwegs.pruef(s), 2200); if (s > 1800 && RAUM[Raum.id] && $('#spiel').hidden) Raum.geh(Z.schlaeft ? 'schlaf' : Raum.id); HUD.neu(); Speicher.sichern();
  },
  deko() {
    const f = INHALT.tage[tagMonat()], d = $('#deko'); d.innerHTML = ''; if (!f || !f.deko || RUHIG) return; const C = ['#2b5fd9', '#ffd25e', '#e24a6e', '#fff', '#3f9b5e'];
    d.innerHTML = Array.from({ length: 16 }, (_, i) => `<span class="dekof" style="left:${(i * 37) % 100}%;animation-duration:${9 + i % 5 * 2}s;animation-delay:${-i * 1.300}s">${f.deko === 'herzen' ? `<svg width="24" height="22" viewBox="-13 -13 26 22">${HERZ(0, 0, 1, C[1 + i % 3])}</svg>` : f.deko === 'schnee' ? '<svg width="9" height="9"><circle cx="4.5" cy="4.5" r="4" fill="#fff"/></svg>' : `<svg width="12" height="12"><rect width="11" height="7" rx="2" fill="${C[i % 5]}"/></svg>`}</span>`).join('');
  },
  schleife() {
    let l = performance.now(), sek = 0, takt = 0; const b = n => {
      // Verdeckt ein Blatt den Raum oder schläft Fritz, reicht jedes zweite Bild. Das spart Akku.
      if ((Blatt.offen() || Z.schlaeft) && !Fritz.schnappt && ++takt % 2) return requestAnimationFrame(b);
      const dt = klemm((n - l) / 1000, .001, .05); l = n; if (this.drin && $('#spiel').hidden && $('#szene').hidden) { Fritz.bild(dt); Ball.bild(dt); Leben.takt(dt); } requestAnimationFrame(b); }; requestAnimationFrame(b);
    let z = Date.now(); setInterval(() => { const t = Date.now(), d = (t - z) / 1000; z = t; if (document.hidden) return; if (d > 0 && d < 5) zeitVergeht(d, false); HUD.neu(); if (HUD.spaeter.length && $('#spiel').hidden && $('#szene').hidden) HUD.spaeter.splice(0).slice(-2).forEach(x => HUD.toast(...x)); if (++sek % 5 === 0) { HUD.punkte(); Speicher.sichern(); if (Z.tag.datum !== heute()) { neuerTag(); this.deko(); HUD.punkte(); this.festPruef(); } } }, 1000);
  },
};
Start.los();
