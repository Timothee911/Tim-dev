// ===== Sons et musique générés (Web Audio) =====
export class Sound {
  constructor() { this.ctx = null; this.on = true; this.musicOn = true; this.step = 0; this.next = 0; }
  init() {
    try {
      if (this.ctx) { if (this.ctx.state !== 'running') this.ctx.resume(); return; }
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
      const c = this.ctx = new C();
      this.master = c.createGain(); this.master.gain.value = this.on ? 0.7 : 0; this.master.connect(c.destination);
      this.sfx = c.createGain(); this.sfx.connect(this.master);
      this.mus = c.createGain(); this.mus.gain.value = this.musicOn ? 0.22 : 0; this.mus.connect(this.master);
      // moteur
      this.eg = c.createGain(); this.eg.gain.value = 0;
      this.ef = c.createBiquadFilter(); this.ef.type = 'lowpass'; this.ef.frequency.value = 600;
      this.e1 = c.createOscillator(); this.e1.type = 'sawtooth'; this.e2 = c.createOscillator(); this.e2.type = 'square';
      this.e1.connect(this.ef); this.e2.connect(this.ef); this.ef.connect(this.eg); this.eg.connect(this.sfx);
      this.e1.start(); this.e2.start();
      // sirène
      this.sg = c.createGain(); this.sg.gain.value = 0; this.so = c.createOscillator(); this.so.type = 'triangle';
      this.so2 = c.createOscillator(); this.so2.type = 'sine';
      this.so.connect(this.sg); this.so2.connect(this.sg); this.sg.connect(this.sfx); this.so.start(); this.so2.start();
      // bruit
      const len = c.sampleRate; const buf = c.createBuffer(1, len, c.sampleRate); const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      this.noise = buf;
      // crissement de pneus
      this.tg = c.createGain(); this.tg.gain.value = 0; const tf = c.createBiquadFilter(); tf.type = 'bandpass'; tf.frequency.value = 1800; tf.Q.value = 3;
      const tn = c.createBufferSource(); tn.buffer = buf; tn.loop = true; tn.connect(tf); tf.connect(this.tg); this.tg.connect(this.sfx); tn.start();
      this.next = c.currentTime + 0.1;
      setInterval(() => this.sched(), 60);
    } catch (e) { this.ctx = null; }
  }
  setOn(v) { this.on = v; if (this.master) this.master.gain.value = v ? 0.7 : 0; }
  setMusic(v) { this.musicOn = v; if (this.mus) this.mus.gain.value = v ? 0.22 : 0; }
  engine(ratio, thr, nitro, playing) {
    if (!this.ctx) return; const t = this.ctx.currentTime;
    const gear = (ratio * 4) % 1, f = 38 + ratio * 70 + gear * 40 + (nitro ? 25 : 0);
    this.e1.frequency.setTargetAtTime(f, t, 0.05); this.e2.frequency.setTargetAtTime(f * 0.502, t, 0.05);
    this.ef.frequency.setTargetAtTime(350 + ratio * 1500 + thr * 400, t, 0.08);
    this.eg.gain.setTargetAtTime(playing ? 0.07 + thr * 0.06 + ratio * 0.05 : 0, t, 0.1);
  }
  skid(v) { if (this.ctx) this.tg.gain.setTargetAtTime(v * 0.07, this.ctx.currentTime, 0.05); }
  siren(vol, time) {
    if (!this.ctx) return; const t = this.ctx.currentTime;
    const f = 700 + Math.sin(time * 3.2) * 260;
    this.so.frequency.setTargetAtTime(f, t, 0.02); this.so2.frequency.setTargetAtTime(f * 1.5, t, 0.02);
    this.sg.gain.setTargetAtTime(vol * 0.045, t, 0.1);
  }
  tone(freq, dur, type = 'sine', vol = 0.15, slide = 0, delay = 0) {
    if (!this.ctx) return; const c = this.ctx, t = c.currentTime + delay;
    const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq + slide), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(this.sfx); o.start(t); o.stop(t + dur + 0.02);
  }
  burst(dur, vol, freq = 800, type = 'lowpass', delay = 0, dest) {
    if (!this.ctx) return; const c = this.ctx, t = c.currentTime + delay;
    const s = c.createBufferSource(); s.buffer = this.noise; const f = c.createBiquadFilter(); f.type = type; f.frequency.value = freq;
    const g = c.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(f); f.connect(g); g.connect(dest || this.sfx); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
  }
  coin() { this.tone(1320, 0.08, 'square', 0.05); this.tone(1980, 0.12, 'square', 0.05, 0, 0.05); }
  crash(v) { this.burst(0.25 + v * 0.3, Math.min(0.6, 0.15 + v * 0.5), 600 + v * 900); this.tone(90, 0.2, 'sine', Math.min(0.4, v * 0.4), -50); }
  nitro() { this.burst(0.6, 0.2, 2400, 'bandpass'); }
  bonus() { [660, 880, 1320].forEach((f, i) => this.tone(f, 0.15, 'triangle', 0.1, 0, i * 0.07)); }
  takedown() { this.crash(0.8); [440, 660, 990].forEach((f, i) => this.tone(f, 0.18, 'square', 0.06, 0, 0.1 + i * 0.08)); }
  click() { this.tone(900, 0.05, 'triangle', 0.06); }
  buy() { [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.2, 'triangle', 0.1, 0, i * 0.08)); }
  bad() { this.tone(220, 0.35, 'sawtooth', 0.12, -120); }
  emp() { this.tone(1600, 0.6, 'sawtooth', 0.12, -1500); this.burst(0.5, 0.2, 300); }
  sched() {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const spb = 60 / 112 / 4; const c = this.ctx;
    const bass = [45, 45, 0, 45, 48, 0, 45, 0, 43, 43, 0, 43, 40, 0, 43, 47];
    while (this.next < c.currentTime + 0.2) {
      const s = this.step % 16, t = this.next, bar = Math.floor(this.step / 16) % 4;
      if (s % 4 === 0) { const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.15); g.gain.setValueAtTime(0.9, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.2); o.connect(g); g.connect(this.mus); o.start(t); o.stop(t + 0.22); }
      if (s % 2 === 1) this.burst(0.04, 0.25, 7000, 'highpass', t - c.currentTime, this.mus);
      if (s === 4 || s === 12) this.burst(0.15, 0.4, 1800, 'bandpass', t - c.currentTime, this.mus);
      const n = bass[s] + (bar === 3 ? 2 : 0);
      if (bass[s]) { const o = c.createOscillator(), g = c.createGain(), f = c.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = 440 * Math.pow(2, (n - 69) / 12); f.type = 'lowpass'; f.frequency.value = 500; g.gain.setValueAtTime(0.35, t); g.gain.exponentialRampToValueAtTime(0.001, t + spb * 1.8); o.connect(f); f.connect(g); g.connect(this.mus); o.start(t); o.stop(t + spb * 2); }
      if (s === 0 || s === 6 || s === 10) { const o = c.createOscillator(), g = c.createGain(); o.type = 'square'; o.frequency.value = 440 * Math.pow(2, (n + 24 - 69 + [0, 3, 7][s % 3]) / 12); g.gain.setValueAtTime(0.05, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.25); o.connect(g); g.connect(this.mus); o.start(t); o.stop(t + 0.3); }
      this.next += spb; this.step++;
    }
  }
}
