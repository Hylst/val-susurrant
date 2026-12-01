/**
 * Moteur audio procédural - Synthèse additive + granulaire
 * Génère musique celtique & ambiance forestière sans fichiers externes.
 */

export class AudioEngine {
  ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private ambBus: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private reverbSend: GainNode | null = null;

  private ambientStoppers: (() => void)[] = [];
  private musicTimer: number | null = null;
  private _musicOn = false;
  private _sfxOn = false;
  private _enabled = false;
  private musicStep = 0;
  private musicBeat = 0.52;

  // ─── public state ────────────────────────────────────────────────────────────
  get enabled() { return this._enabled; }
  get musicOn() { return this._musicOn; }
  get sfxOn() { return this._sfxOn; }

  // ─── init ────────────────────────────────────────────────────────────────────
  init(): boolean {
    if (this.ctx) return true;
    try {
      const AC = window.AudioContext ?? (window as any).webkitAudioContext;
      this.ctx = new AC();

      this.master = this.ctx.createGain(); this.master.gain.value = 0.72;
      this.master.connect(this.ctx.destination);

      // Reverb
      this.reverbNode = this.ctx.createConvolver();
      this.reverbNode.buffer = this.buildIR(2.8, 0.5);
      this.reverbSend = this.ctx.createGain(); this.reverbSend.gain.value = 0.28;
      this.reverbSend.connect(this.reverbNode);
      this.reverbNode.connect(this.master);

      this.musicBus = this.ctx.createGain(); this.musicBus.gain.value = 0.5;
      this.musicBus.connect(this.master);
      this.musicBus.connect(this.reverbSend!);

      this.ambBus = this.ctx.createGain(); this.ambBus.gain.value = 0.4;
      this.ambBus.connect(this.master);
      this.ambBus.connect(this.reverbSend!);

      this.sfxBus = this.ctx.createGain(); this.sfxBus.gain.value = 0.8;
      this.sfxBus.connect(this.master);
      this.sfxBus.connect(this.reverbSend!);

      return true;
    } catch { return false; }
  }

  private buildIR(duration: number, decay: number): AudioBuffer {
    const ctx = this.ctx!;
    const rate = ctx.sampleRate;
    const len = Math.floor(rate * duration);
    const buf = ctx.createBuffer(2, len, rate);
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c);
      for (let i = 0; i < len; i++)
        d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay * 10);
    }
    return buf;
  }

  async resume() { if (this.ctx?.state === 'suspended') await this.ctx.resume(); }

  enable(): boolean {
    if (!this.init()) return false;
    this._enabled = true; this._sfxOn = true; this._musicOn = true;
    this.resume();
    return true;
  }

  disable() {
    this._enabled = false; this._musicOn = false; this._sfxOn = false;
    this.stopAmbient(); this.stopMusic();
  }

  toggleMusic() {
    if (!this._enabled) return;
    this._musicOn = !this._musicOn;
    if (this._musicOn) this.startMusic(); else this.stopMusic();
  }

  toggleSfx() { if (this._enabled) this._sfxOn = !this._sfxOn; }

  setMasterVol(v: number) { if (this.master) this.master.gain.setTargetAtTime(v, this.ctx!.currentTime, 0.1); }
  setMusicVol(v: number)  { if (this.musicBus) this.musicBus.gain.setTargetAtTime(v, this.ctx!.currentTime, 0.1); }
  setAmbVol(v: number)    { if (this.ambBus) this.ambBus.gain.setTargetAtTime(v, this.ctx!.currentTime, 0.1); }

  // ─── Ambiance forestière ──────────────────────────────────────────────────
  startAmbient() {
    if (!this.ctx || !this.ambBus || this.ambientStoppers.length) return;
    const ctx = this.ctx, out = this.ambBus, now = ctx.currentTime;

    // 1. Vent (bruit rose filtré + LFO)
    const windBuf = ctx.createBuffer(1, ctx.sampleRate * 6, ctx.sampleRate);
    const wd = windBuf.getChannelData(0); let prev = 0;
    for (let i = 0; i < wd.length; i++) { prev = 0.97 * prev + 0.03 * (Math.random() * 2 - 1); wd[i] = prev * 1.7; }
    const wind = ctx.createBufferSource(); wind.buffer = windBuf; wind.loop = true;
    const wFilt = ctx.createBiquadFilter(); wFilt.type = 'lowpass'; wFilt.frequency.value = 520; wFilt.Q.value = 0.5;
    const wLfo = ctx.createOscillator(); wLfo.frequency.value = 0.06;
    const wLfoG = ctx.createGain(); wLfoG.gain.value = 190;
    wLfo.connect(wLfoG).connect(wFilt.frequency);
    const wGain = ctx.createGain(); wGain.gain.value = 0;
    wind.connect(wFilt).connect(wGain).connect(out);
    wind.start(now); wLfo.start(now);
    wGain.gain.linearRampToValueAtTime(0.18, now + 5);
    this.ambientStoppers.push(() => { wGain.gain.setTargetAtTime(0, ctx.currentTime, 0.3); setTimeout(() => { try { wind.stop(); wLfo.stop(); } catch {} }, 600); });

    // 2. Criquets (bruit bandpass pulsé)
    const cricketBuf = ctx.createBuffer(1, ctx.sampleRate * 0.18, ctx.sampleRate);
    const cd = cricketBuf.getChannelData(0);
    for (let i = 0; i < cd.length; i++) cd[i] = Math.sin(i * 0.4) * (Math.random() * 2 - 1) * 0.8;
    const cricket = ctx.createBufferSource(); cricket.buffer = cricketBuf; cricket.loop = true;
    const cFilt = ctx.createBiquadFilter(); cFilt.type = 'bandpass'; cFilt.frequency.value = 3800; cFilt.Q.value = 12;
    const cGain = ctx.createGain(); cGain.gain.value = 0;
    cricket.connect(cFilt).connect(cGain).connect(out);
    cricket.start(now);
    cGain.gain.linearRampToValueAtTime(0.055, now + 7);
    this.ambientStoppers.push(() => { cGain.gain.setTargetAtTime(0, ctx.currentTime, 0.2); setTimeout(() => { try { cricket.stop(); } catch {} }, 500); });

    // 3. Drones elfiques (oscillateurs harmoniques)
    const droneFreqs = [55, 82.41, 110, 164.81];
    const droneGains: GainNode[] = [];
    droneFreqs.forEach((f, i) => {
      const o = ctx.createOscillator(); o.type = i < 2 ? 'sine' : 'triangle'; o.frequency.value = f;
      const vib = ctx.createOscillator(); vib.frequency.value = 0.11 + i * 0.05;
      const vibG = ctx.createGain(); vibG.gain.value = 0.3 + i * 0.1;
      vib.connect(vibG).connect(o.frequency);
      const g = ctx.createGain(); g.gain.value = 0;
      o.connect(g).connect(out);
      o.start(now); vib.start(now);
      g.gain.linearRampToValueAtTime([0.06, 0.04, 0.03, 0.025][i], now + 6 + i * 1.5);
      droneGains.push(g);
      this.ambientStoppers.push(() => { g.gain.setTargetAtTime(0, ctx.currentTime, 0.5); setTimeout(() => { try { o.stop(); vib.stop(); } catch {} }, 1200); });
    });

    // 4. Gouttes d'eau de temps en temps (percussions molles)
    const scheduleDrops = () => {
      if (!this.ambientStoppers.length) return;
      const t = ctx.currentTime + 0.8 + Math.random() * 3.5;
      const f = 1400 + Math.random() * 600;
      this.playTone(f, t, 0.08, 'sine', 0.06, out, 0.004, 0.2);
      this.playTone(f * 1.5, t + 0.02, 0.06, 'sine', 0.03, out, 0.004, 0.15);
      const id = window.setTimeout(scheduleDrops, (1.5 + Math.random() * 3) * 1000);
      this.ambientStoppers.push(() => clearTimeout(id));
    };
    scheduleDrops();

    // 5. Chouette sporadique
    const scheduleOwl = () => {
      if (!this.ambientStoppers.length) return;
      const wait = (12 + Math.random() * 20) * 1000;
      const id = window.setTimeout(() => {
        if (!this.ambientStoppers.length) return;
        const t = ctx.currentTime;
        [0, 0.18].forEach(dt => {
          const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = 0;
          o.frequency.setValueAtTime(350 + Math.random() * 80, t + dt);
          o.frequency.exponentialRampToValueAtTime(280, t + dt + 0.4);
          const g = ctx.createGain(); g.gain.setValueAtTime(0, t + dt);
          g.gain.linearRampToValueAtTime(0.06, t + dt + 0.05);
          g.gain.exponentialRampToValueAtTime(0.0001, t + dt + 0.5);
          o.connect(g).connect(out); o.start(t + dt); o.stop(t + dt + 0.55);
        });
        scheduleOwl();
      }, wait);
      this.ambientStoppers.push(() => clearTimeout(id));
    };
    scheduleOwl();
  }

  stopAmbient() {
    this.ambientStoppers.forEach(s => s());
    this.ambientStoppers = [];
  }

  // ─── Musique celtique procédurale ─────────────────────────────────────────
  // Gamme pentatonique dorienne en La
  private readonly SCALE = [
    220, 246.94, 261.63, 293.66, 329.63,
    369.99, 392.00, 440, 493.88, 523.25,
    587.33, 659.25, 783.99, 880
  ];
  // Motif de mélodie (indices dans SCALE)
  private readonly MELODY = [7,9,10,7,5,7,4,5,7,9,7,5,4,5,7,10,9,7,5,4,2,4,5,7];
  private readonly CHORD_BASS = [
    [0, 4, 7], [0, 4, 7], [2, 5, 9], [2, 5, 9],
    [4, 7, 11], [4, 7, 11], [0, 4, 7], [0, 4, 7],
  ];

  startMusic() {
    if (!this.ctx || !this.musicBus || this._musicOn && this.musicTimer) return;
    this._musicOn = true;

    const tick = () => {
      if (!this._musicOn || !this.ctx || !this.musicBus) return;
      const t = this.ctx.currentTime;
      const beat = this.musicBeat;
      const step = this.musicStep;

      // Mélodie principale (flûte triangle)
      const mIdx = this.MELODY[step % this.MELODY.length];
      const mFreq = this.SCALE[mIdx];
      this.playTone(mFreq, t, beat * 1.6, 'triangle', 0.07, this.musicBus, 0.01, 0.25);

      // Shimmer haute octave (sine)
      if (step % 3 === 0) {
        this.playTone(mFreq * 2, t + 0.01, beat * 1.2, 'sine', 0.025, this.musicBus, 0.01, 0.2);
      }

      // Basse celtique (sine grave)
      if (step % 4 === 0) {
        const bar = Math.floor(step / 4) % this.CHORD_BASS.length;
        this.CHORD_BASS[bar].forEach((n, i) => {
          const freq = this.SCALE[n] / 2;
          this.playTone(freq, t + i * 0.003, beat * 3.8, 'sine', i === 0 ? 0.12 : 0.05, this.musicBus!, 0.02, 0.4);
        });
      }

      // Harpe (arpeggiation 8ème)
      if (step % 8 === 5) {
        [5,7,9,10].forEach((n, i) => {
          this.playTone(this.SCALE[n] * 2, t + i * 0.065, beat * 0.8, 'sine', 0.04, this.musicBus!, 0.005, 0.25);
        });
      }

      // Clochette aléatoire
      if (Math.random() < 0.12) {
        const f = this.SCALE[Math.floor(Math.random() * this.SCALE.length)] * 4;
        this.bell(f, 0.008, 1.2, false);
      }

      this.musicStep++;
    };

    tick();
    this.musicTimer = window.setInterval(tick, this.musicBeat * 1000);
  }

  stopMusic() {
    this._musicOn = false;
    if (this.musicTimer) { clearInterval(this.musicTimer); this.musicTimer = null; }
  }

  // ─── Utilitaire de synthèse ───────────────────────────────────────────────
  playTone(
    freq: number, when: number, dur: number,
    type: OscillatorType, peak: number,
    dest?: AudioNode | null,
    attack = 0.02, release = 0.3
  ) {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const o = ctx.createOscillator(); o.type = type; o.frequency.value = freq;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(peak, when + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur + release);
    o.connect(g); g.connect(dest ?? this.sfxBus!);
    o.start(when); o.stop(when + dur + release + 0.05);
  }

  // ─── SFX ─────────────────────────────────────────────────────────────────
  bell(freq = 880, peak = 0.18, dur = 1.5, useSfx = true) {
    if (!this.ctx) return;
    if (useSfx && !this._sfxOn) return;
    const ctx = this.ctx, t = ctx.currentTime;
    const dest = useSfx ? this.sfxBus : this.musicBus;
    [1, 2.756, 5.4, 8.93].forEach((p, i) => {
      const amps = [1, 0.5, 0.25, 0.12];
      const decays = [dur, dur * 0.7, dur * 0.45, dur * 0.28];
      this.playTone(freq * p, t, decays[i], 'sine', peak * amps[i], dest, 0.004, 0.5);
    });
  }

  sparkle(freq = 1760) {
    if (!this._sfxOn || !this.ctx) return;
    const t = this.ctx.currentTime;
    [1, 1.5, 2, 2.67].forEach((m, i) =>
      this.playTone(freq * m, t + i * 0.045, 0.35, 'sine', 0.07 / (i + 1), this.sfxBus, 0.005, 0.25)
    );
  }

  magicWhoosh() {
    if (!this._sfxOn || !this.ctx) return;
    const ctx = this.ctx, t = ctx.currentTime;
    const len = Math.floor(ctx.sampleRate * 0.9);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI);
    const src = ctx.createBufferSource(); src.buffer = buf;
    const filt = ctx.createBiquadFilter(); filt.type = 'bandpass'; filt.Q.value = 3;
    filt.frequency.setValueAtTime(200, t); filt.frequency.exponentialRampToValueAtTime(2800, t + 0.7);
    const g = ctx.createGain(); g.gain.value = 0.1;
    src.connect(filt).connect(g).connect(this.sfxBus!);
    src.start(t); src.stop(t + 0.9);
  }

  doorCreak() {
    if (!this._sfxOn || !this.ctx) return;
    const ctx = this.ctx, t = ctx.currentTime;
    const len = Math.floor(ctx.sampleRate * 0.7);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource(); src.buffer = buf;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 10;
    f.frequency.setValueAtTime(380, t); f.frequency.exponentialRampToValueAtTime(1800, t + 0.4);
    const g = ctx.createGain(); g.gain.value = 0.13;
    src.connect(f).connect(g).connect(this.sfxBus!);
    src.start(t); src.stop(t + 0.7);
  }

  pop() {
    if (!this._sfxOn || !this.ctx) return;
    const ctx = this.ctx, t = ctx.currentTime;
    const o = ctx.createOscillator(); o.type = 'sine';
    o.frequency.setValueAtTime(900, t); o.frequency.exponentialRampToValueAtTime(180, t + 0.2);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.2, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
    o.connect(g).connect(this.sfxBus!); o.start(t); o.stop(t + 0.25);
  }

  giggle() {
    if (!this._sfxOn || !this.ctx) return;
    const ctx = this.ctx, t = ctx.currentTime;
    [0, 0.07, 0.14, 0.21, 0.28].forEach((dt, i) => {
      const f = 1100 + i * 180 + Math.random() * 60;
      this.playTone(f, t + dt, 0.1, 'triangle', 0.09, this.sfxBus, 0.004, 0.09);
    });
  }

  chimeArpeggio() {
    if (!this._sfxOn || !this.ctx) return;
    const ctx = this.ctx, t = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) =>
      this.playTone(f, t + i * 0.1, 1.2, 'sine', 0.11, this.sfxBus, 0.005, 0.45)
    );
  }

  fairyFound() {
    if (!this._sfxOn || !this.ctx) return;
    this.chimeArpeggio();
    setTimeout(() => this.bell(1320, 0.12, 1.0), 550);
    setTimeout(() => this.bell(1760, 0.08, 0.8), 950);
  }

  raindrops(count = 4) {
    if (!this._sfxOn || !this.ctx) return;
    const ctx = this.ctx;
    for (let i = 0; i < count; i++) {
      const t = ctx.currentTime + i * (0.05 + Math.random() * 0.1);
      const f = 1200 + Math.random() * 800;
      this.playTone(f, t, 0.06, 'sine', 0.05, this.sfxBus, 0.003, 0.18);
      this.playTone(f * 1.4, t + 0.02, 0.04, 'sine', 0.025, this.sfxBus, 0.003, 0.12);
    }
  }

  collectFirefly() {
    if (!this._sfxOn || !this.ctx) return;
    const ctx = this.ctx, t = ctx.currentTime;
    this.playTone(880, t, 0.18, 'sine', 0.14, this.sfxBus, 0.004, 0.2);
    this.playTone(1320, t + 0.08, 0.14, 'sine', 0.1, this.sfxBus, 0.004, 0.18);
    this.playTone(1760, t + 0.16, 0.1, 'sine', 0.07, this.sfxBus, 0.004, 0.15);
  }

  unlockSuccess() {
    if (!this._sfxOn || !this.ctx) return;
    const ctx = this.ctx, t = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      this.playTone(f, t + i * 0.14, 1.8 - i * 0.25, 'sine', 0.13 - i * 0.02, this.sfxBus, 0.01, 0.6);
    });
    setTimeout(() => this.bell(2093, 0.1, 1.5), 700);
  }
}

export const audio = new AudioEngine();
