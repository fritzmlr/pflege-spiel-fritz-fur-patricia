/* Ton: Stimme aus audio/, Effekte und Klaviermusik werden live erzeugt */
const Ton = {
  ctx: null, puffer: {}, laeuft: null, pegel: 0,
  start() { // muss aus einer Berührung heraus aufgerufen werden
    if (!this.ctx) {
      const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
      this.ctx = new A();
      const c = this.ctx, k = c.createDynamicsCompressor(); k.connect(c.destination);
      this.stimmeBus = c.createGain(); this.fxBus = c.createGain(); this.musikBus = c.createGain();
      this.analyse = c.createAnalyser(); this.analyse.fftSize = 512; this.daten = new Uint8Array(512);
      this.stimmeBus.connect(this.analyse); this.analyse.connect(k); this.fxBus.connect(k); this.musikBus.connect(k);
      this.fxBus.gain.value = .5; this.musikBus.gain.value = .0; this.stimmeBus.gain.value = 1.15;
      for (const n in INHALT.stimme) this.laden(n);
      this.stumm(); this.musikAn();
    }
    if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {});
  },
  stumm() { try { if (navigator.audioSession) navigator.audioSession.type = Z.opt.stumm ? 'playback' : 'ambient'; } catch (e) {} },
  async laden(n) {
    if (this.puffer[n]) return this.puffer[n];
    try {
      const r = await fetch(`audio/${n}.mp3`); if (!r.ok) return null;
      const b = await r.arrayBuffer();
      return this.puffer[n] = await new Promise((ok, nein) => { const p = this.ctx.decodeAudioData(b, ok, nein); if (p && p.catch) p.catch(nein); });
    } catch (e) { return null; }
  },
  hat: n => n in INHALT.stimme,
  async sag(n, o = {}) { // spielt eine Aufnahme; o.tempo, o.laut, o.vorrang
    if (!this.ctx || (!Z.opt.stimme && !o.immer) || !this.hat(n)) return 0;
    if (this.laeuft && !o.vorrang) return 0;
    const b = this.puffer[n] || await this.laden(n); if (!b) return 0;
    if (this.laeuft) { if (!o.vorrang) return 0; this.schweig(); }
    const q = this.ctx.createBufferSource(), g = this.ctx.createGain();
    q.buffer = b; q.playbackRate.value = o.tempo || 1; g.gain.value = o.laut || 1;
    q.connect(g); g.connect(o.fremd ? this.fxBus : this.stimmeBus); q.start();
    if (!o.fremd) { this.laeuft = q; q.name = n; q.onended = () => { if (this.laeuft === q) this.laeuft = null; }; }
    return b.duration / (o.tempo || 1);
  },
  schweig() { const q = this.laeuft; this.laeuft = null; if (q) try { q.stop(); } catch (e) {} },
  mund() { // 0..1 für die Lippenbewegung
    if (!this.laeuft || !this.analyse) return this.pegel = 0;
    this.analyse.getByteTimeDomainData(this.daten); let s = 0;
    for (const x of this.daten) s += (x - 128) ** 2;
    return this.pegel = lerp(this.pegel, klemm(Math.sqrt(s / 512) / 26, 0, 1), .5);
  },
  /* ----- Effekte ----- */
  ton(f, d = .12, o = {}) {
    if (!this.ctx || !(o.bus || Z.opt.ton)) return;
    const c = this.ctx, t = c.currentTime + (o.in || 0), q = c.createOscillator(), g = c.createGain();
    q.type = o.art || 'sine'; q.frequency.setValueAtTime(f, t); if (o.nach) q.frequency.exponentialRampToValueAtTime(o.nach, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(o.laut || .25, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    q.connect(g); g.connect(o.bus || this.fxBus); q.start(t); q.stop(t + d + .03);
  },
  rauschen(d = .15, o = {}) {
    if (!this.ctx || !Z.opt.ton) return;
    const c = this.ctx, t = c.currentTime + (o.in || 0);
    if (!this.rb) { this.rb = c.createBuffer(1, c.sampleRate, c.sampleRate); const x = this.rb.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; }
    const q = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    q.buffer = this.rb; q.loop = true; f.type = o.filter || 'bandpass'; f.frequency.setValueAtTime(o.f || 1200, t); if (o.nach) f.frequency.exponentialRampToValueAtTime(o.nach, t + d); f.Q.value = o.q || 1;
    g.gain.setValueAtTime(o.laut || .2, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    q.connect(f); f.connect(g); g.connect(this.fxBus); q.start(t, Math.random() * .5); q.stop(t + d + .02);
  },
  fx: {
    tipp() { Ton.ton(520, .07, { art: 'triangle', nach: 700, laut: .16 }); },
    muenze() { Ton.ton(988, .08, { art: 'square', laut: .07 }); Ton.ton(1319, .22, { art: 'square', laut: .07, in: .07 }); },
    plopp() { Ton.ton(260, .11, { nach: 720, laut: .3 }); },
    blase() { Ton.ton(zufall(500, 900), .09, { nach: zufall(1100, 1700), laut: .1 }); },
    biss() { Ton.rauschen(.09, { f: 1900, q: 1.5, laut: .5 }); Ton.rauschen(.06, { f: 900, laut: .4, in: .07 }); },
    wusch() { Ton.rauschen(.25, { f: 500, nach: 2400, laut: .2 }); },
    sprung() { Ton.ton(300, .16, { nach: 640, art: 'triangle', laut: .2 }); },
    feder() { Ton.ton(260, .3, { nach: 1200, art: 'triangle', laut: .28 }); },
    aua() { Ton.ton(220, .25, { nach: 80, art: 'sawtooth', laut: .16 }); Ton.rauschen(.15, { f: 300, laut: .3 }); },
    gut() { [659, 784, 988].forEach((f, i) => Ton.ton(f, .16, { in: i * .07, art: 'triangle', laut: .18 })); },
    schlecht() { [330, 262].forEach((f, i) => Ton.ton(f, .22, { in: i * .13, art: 'triangle', laut: .18 })); },
    level() { [523, 659, 784, 1047, 1319].forEach((f, i) => Ton.ton(f, .32, { in: i * .1, art: 'triangle', laut: .2 })); },
    schalter() { Ton.rauschen(.03, { f: 2600, laut: .5 }); Ton.ton(180, .05, { laut: .25 }); },
    schluck(i = 0) { Ton.ton(260 + i * 60, .1, { laut: .16 }); },
    wasser() { Ton.rauschen(.35, { f: 3200, q: .6, laut: .12 }); },
    kick() { Ton.ton(160, .14, { nach: 50, laut: .5 }); Ton.rauschen(.05, { f: 800, laut: .4 }); },
    karte() { Ton.rauschen(.05, { f: 3000, laut: .25 }); Ton.ton(420, .05, { laut: .12 }); },
    selten() { [784, 988, 1175, 1568, 1976].forEach((f, i) => Ton.ton(f, .5, { in: i * .09, laut: .14 })); },
  },
  klavier(m, d = .9, laut = .3, wann = 0, bus) {
    if (!this.ctx) return; const f = 440 * 2 ** ((m - 69) / 12), b = bus || this.fxBus;
    if (!bus && !Z.opt.ton) return;
    this.ton(f, d, { in: wann, art: 'triangle', laut, bus: b }); this.ton(f * 2, d * .55, { in: wann, laut: laut * .35, bus: b }); this.ton(f * 3, d * .25, { in: wann, laut: laut * .12, bus: b });
  },
  /* ----- Hintergrundmusik: eigene kleine Klaviermelodie ----- */
  musikAn() {
    if (!this.ctx) return;
    this.musikBus.gain.setTargetAtTime(Z.opt.musik ? .2 : 0, this.ctx.currentTime, .4);
    if (this.mt) return;
    const AKK = [[48, 55, 64], [45, 52, 60], [41, 48, 57], [43, 50, 59], [48, 55, 64], [40, 52, 59], [41, 53, 60], [43, 50, 62]];
    const MEL = [[76, 0, 79, 0, 81, 79, 76, 0], [72, 0, 74, 76, 0, 74, 72, 0], [69, 0, 72, 0, 77, 76, 72, 0], [74, 0, 0, 71, 74, 0, 79, 0],
      [76, 0, 79, 0, 84, 83, 79, 0], [76, 0, 74, 71, 0, 71, 74, 0], [72, 0, 69, 0, 72, 74, 76, 0], [74, 0, 71, 0, 67, 0, 0, 0]];
    let s = 0, naechst = this.ctx.currentTime + .3; const st = .34;
    this.mt = setInterval(() => {
      if (this.ctx.state !== 'running') return;
      if (naechst < this.ctx.currentTime) naechst = this.ctx.currentTime + .1;
      while (naechst < this.ctx.currentTime + .5) {
        const t = s % 64, a = t >> 3, i = t & 7, w = naechst - this.ctx.currentTime, runde = (s >> 6) % 3;
        if (Z.opt.musik && !this.musikPause) {
          const k = AKK[a]; if (i % 2 === 0) this.klavier(k[[0, 1, 2, 1][i >> 1]], 1.1, .2, w, this.musikBus);
          const m = MEL[a][i]; if (m && runde !== 2) this.klavier(m - (Z.schlaeft ? 12 : 0), 1.2, runde ? .16 : .22, w, this.musikBus);
        }
        s++; naechst += st * (Z.schlaeft ? 1.35 : 1);
      }
    }, 180);
  },
};
document.addEventListener('visibilitychange', () => { if (!Ton.ctx) return; document.hidden ? Ton.ctx.suspend() : Ton.ctx.resume().catch(() => {}); });
