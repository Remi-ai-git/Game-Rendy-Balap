/* ---------- suara (WebAudio, motor listrik) ---------- */
const SOUNDS = {
  electric: { t1: 'sawtooth', t2: 'sine', v2: 1, m2: 2.02, base: 70, k: 21, gk: 35, lp: 400, lpg: 1700, vol: 1 },
  scifi: { t1: 'sine', t2: 'triangle', v2: 0.7, m2: 1.5, base: 180, k: 26, gk: 60, lp: 1400, lpg: 2000, vol: 1.1, vib: 18, vibR: 7 },
  twostroke: { t1: 'square', t2: 'sawtooth', v2: 0.8, m2: 0.5, base: 55, k: 13, gk: 45, lp: 700, lpg: 2600, vol: 0.9, am: true, amDiv: 2 },
  vtwin: { t1: 'sawtooth', t2: 'square', v2: 0.6, m2: 0.5, base: 32, k: 6, gk: 14, lp: 500, lpg: 900, vol: 1.3, am: true, amDiv: 1.5 },
  turbine: { t1: 'sine', t2: 'sawtooth', v2: 0.35, m2: 1.51, base: 420, k: 40, gk: 120, lp: 2400, lpg: 2600, vol: 0.8, bp: true },
  rendy: { t1: 'sawtooth', t2: 'square', v2: 0.55, m2: 0.5, base: 85, k: 24, gk: 55, lp: 600, lpg: 2400, vol: 1.15, vib: 9, vibR: 5 }
};
const AU = {
  ctx: null, master: null, eng: [],
  init() { if (this.ctx) return; const A = window.AudioContext || window.webkitAudioContext; if (!A) return; try { this.ctx = new A(); this.master = this.ctx.createGain(); this.master.gain.value = cfg.sound ? 0.55 : 0; this.master.connect(this.ctx.destination); } catch (e) { this.ctx = null; } },
  resume() { if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume(); },
  setOn(v) { if (this.master) this.master.gain.value = v ? 0.55 : 0; },
  engine(i, type) {
    if (!this.ctx) return null; type = type || 'electric';
    const old = this.eng[i]; if (old && old.type === type) return old;
    if (old) { try { old.g.gain.value = 0; old.nodes.forEach(n => n.stop && n.stop()); } catch (e) { } }
    const P = SOUNDS[type] || SOUNDS.electric, c = this.ctx;
    const o1 = c.createOscillator(), o2 = c.createOscillator(), f = c.createBiquadFilter(), am = c.createGain(), g = c.createGain();
    o1.type = P.t1; o2.type = P.t2; f.type = P.bp ? 'bandpass' : 'lowpass'; f.frequency.value = 800; g.gain.value = 0; am.gain.value = 1;
    const o2g = c.createGain(); o2g.gain.value = P.v2;
    o1.connect(f); o2.connect(o2g); o2g.connect(f); f.connect(am); am.connect(g); g.connect(this.master);
    const nodes = [o1, o2]; let lfo = null, lg = null;
    if (P.am || P.vib) { lfo = c.createOscillator(); lfo.type = P.am ? 'square' : 'sine'; lg = c.createGain(); lg.gain.value = P.am ? 0.45 : P.vib; lfo.connect(lg); if (P.am) lg.connect(am.gain); else { lg.connect(o1.frequency); } lfo.start(); nodes.push(lfo); }
    o1.start(); o2.start();
    return (this.eng[i] = { type, P, o1, o2, f, g, lfo, nodes });
  },
  updEngine(i, sp, gas, on, type) {
    const e = this.engine(i, type); if (!e) return; const P = e.P, t = this.ctx.currentTime, fr = P.base + sp * P.k + gas * P.gk;
    e.o1.frequency.setTargetAtTime(fr, t, 0.06); e.o2.frequency.setTargetAtTime(fr * P.m2, t, 0.06);
    e.f.frequency.setTargetAtTime(P.lp + gas * P.lpg + sp * 35, t, 0.06);
    if (e.lfo) e.lfo.frequency.setTargetAtTime(P.am ? Math.max(8, fr / P.amDiv) : P.vibR, t, 0.06);
    e.g.gain.setTargetAtTime(on ? (0.03 + gas * 0.06 + Math.min(sp, 30) * 0.0018) * P.vol : 0, t, 0.08);
  },
  preview(type) {
    if (!this.ctx) return; let k = 0; clearInterval(this._pv);
    this._pv = setInterval(() => { k++; const sp = k < 30 ? k : Math.max(0, 60 - k); this.updEngine(9, sp * 0.9, k < 30 ? 1 : 0.2, k < 62, type); if (k > 64) { clearInterval(this._pv); this.updEngine(9, 0, 0, false, type); } }, 40);
  },
  boing() { if (!this.ctx) return; const c = this.ctx, o = c.createOscillator(), g = c.createGain(), t = c.currentTime; o.type = 'sine'; o.frequency.setValueAtTime(180, t); o.frequency.exponentialRampToValueAtTime(900, t + 0.25); g.gain.setValueAtTime(0.25, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.35); o.connect(g); g.connect(this.master); o.start(t); o.stop(t + 0.4); },
  coin() { this.beep(1320, 0.07, 'square', 0.08); setTimeout(() => this.beep(1980, 0.12, 'square', 0.08), 60); },
  stopEngines() { if (!this.ctx) return; for (const e of this.eng) if (e) e.g.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05); for (const e of this.scr) if (e) e.g.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05); },
  scr: [],
  scrape(i, lvl) {
    if (!this.ctx) return;
    let e = this.scr[i];
    if (!e) {
      const c = this.ctx, n = c.sampleRate * 2, buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
      for (let k = 0; k < n; k++) d[k] = (Math.random() * 2 - 1) * (0.6 + 0.4 * Math.sin(k * 0.013));
      const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
      s.buffer = buf; s.loop = true; f.type = 'bandpass'; f.frequency.value = 3200; f.Q.value = 0.9; g.gain.value = 0;
      s.connect(f); f.connect(g); g.connect(this.master); s.start(); e = this.scr[i] = { f, g };
    }
    const t = this.ctx.currentTime;
    e.g.gain.setTargetAtTime(lvl * 0.32, t, 0.04); e.f.frequency.setTargetAtTime(2400 + lvl * 2600, t, 0.05);
  },
  beep(freq, dur, type, vol) {
    if (!this.ctx) return; const c = this.ctx, o = c.createOscillator(), g = c.createGain(), t = c.currentTime;
    o.type = type || 'square'; o.frequency.value = freq; g.gain.setValueAtTime(vol || 0.18, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(this.master); o.start(t); o.stop(t + dur + 0.02);
  },
  noise(dur, vol, freq) {
    if (!this.ctx) return; const c = this.ctx, n = Math.floor(c.sampleRate * dur), buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = buf; f.type = 'lowpass'; f.frequency.value = freq || 800; g.gain.value = vol || 0.4;
    s.connect(f); f.connect(g); g.connect(this.master); s.start();
  },
  chime() { this.beep(880, 0.12, 'triangle', 0.15); setTimeout(() => this.beep(1320, 0.18, 'triangle', 0.15), 90); }
};

