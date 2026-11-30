// Procedural Web Audio API sound engine for MILANIST
// Synced opening roar/impact, dark Milanese runway groove, and tactile studio SFX.

class MilanistSoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;
  private beatActive = false;
  private beatTimer: number | null = null;
  private beatStep = 0;
  private noiseCache: AudioBuffer | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public unlock(): boolean {
    const ctx = this.ensureContext();
    return Boolean(ctx && ctx.state !== 'closed');
  }

  public isUnlocked(): boolean {
    return Boolean(this.ctx && this.ctx.state === 'running');
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public isBeatActive(): boolean {
    return this.beatActive;
  }

  public setEnabled(next: boolean): void {
    this.enabled = next;
    if (!next) {
      this.stopRunwayBeat();
    } else {
      this.ensureContext();
      this.playDetentClick();
    }
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseCache && this.noiseCache.sampleRate === ctx.sampleRate) {
      return this.noiseCache;
    }
    const sampleRate = ctx.sampleRate;
    const length = Math.floor(sampleRate * 1.6);
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseCache = buffer;
    return buffer;
  }

  // Opening 00:00 cinematic impact: brass-like dark chord stab + 808 sub drop + breath snarl
  public playOpeningRoar(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // 1. Sub-bass 808 drop
    const sub = ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(150, now);
    sub.frequency.exponentialRampToValueAtTime(46, now + 0.12);
    sub.frequency.exponentialRampToValueAtTime(34, now + 0.9);

    const subGain = ctx.createGain();
    subGain.gain.setValueAtTime(0.001, now);
    subGain.gain.linearRampToValueAtTime(0.55, now + 0.012);
    subGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.95);
    sub.connect(subGain);
    subGain.connect(ctx.destination);
    sub.start(now);
    sub.stop(now + 1.0);

    // 2. Dark brass / cinematic synth swell (D2 + A2 + F3)
    [73.42, 110.0, 174.61].forEach((freq) => {
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(1200, now);
      lp.frequency.exponentialRampToValueAtTime(240, now + 0.75);
      lp.Q.setValueAtTime(2.5, now);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.09, now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.8);

      osc.connect(lp);
      lp.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.85);
    });

    // 3. Textured air snarl burst
    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(620, now);
    bp.frequency.exponentialRampToValueAtTime(260, now + 0.65);
    bp.Q.setValueAtTime(2.2, now);

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.001, now);
    nGain.gain.linearRampToValueAtTime(0.18, now + 0.03);
    nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.7);

    noise.connect(bp);
    bp.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.72);
  }

  private activeRoarNodes: { gain: GainNode; nodes: AudioScheduledSourceNode[] } | null = null;

  // Realistic resonant black panther roar with throat formants & breath snarl
  public playPantherRoar(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.stopPantherRoar();

    const now = ctx.currentTime;
    const dur = 1.65;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.001, now);
    master.gain.linearRampToValueAtTime(0.55, now + 0.14);
    master.gain.setValueAtTime(0.52, now + 0.55);
    master.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    master.connect(ctx.destination);

    // Vocal cord fundamental + octave growl
    const osc1 = ctx.createOscillator();
    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(92, now);
    osc1.frequency.exponentialRampToValueAtTime(112, now + 0.18);
    osc1.frequency.exponentialRampToValueAtTime(64, now + 0.85);
    osc1.frequency.exponentialRampToValueAtTime(44, now + dur);

    const osc2 = ctx.createOscillator();
    osc2.type = 'sawtooth';
    osc2.frequency.setValueAtTime(138, now);
    osc2.frequency.exponentialRampToValueAtTime(164, now + 0.18);
    osc2.frequency.exponentialRampToValueAtTime(95, now + 0.85);
    osc2.frequency.exponentialRampToValueAtTime(62, now + dur);

    // Throat rasp FM flutter (~32 Hz)
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(32, now);
    const lfoGain = ctx.createGain();
    lfoGain.gain.setValueAtTime(18, now);
    lfo.connect(lfoGain);
    lfoGain.connect(osc1.frequency);
    lfoGain.connect(osc2.frequency);

    // Two parallel throat formant bandpass filters
    const formant1 = ctx.createBiquadFilter();
    formant1.type = 'bandpass';
    formant1.frequency.setValueAtTime(360, now);
    formant1.frequency.linearRampToValueAtTime(520, now + 0.25);
    formant1.frequency.exponentialRampToValueAtTime(210, now + dur);
    formant1.Q.setValueAtTime(3.2, now);

    const formant2 = ctx.createBiquadFilter();
    formant2.type = 'bandpass';
    formant2.frequency.setValueAtTime(840, now);
    formant2.frequency.linearRampToValueAtTime(1180, now + 0.22);
    formant2.frequency.exponentialRampToValueAtTime(420, now + dur);
    formant2.Q.setValueAtTime(4.0, now);

    const voiceGain = ctx.createGain();
    voiceGain.gain.setValueAtTime(0.45, now);

    osc1.connect(formant1);
    osc2.connect(formant1);
    osc1.connect(formant2);
    osc2.connect(formant2);
    formant1.connect(voiceGain);
    formant2.connect(voiceGain);
    voiceGain.connect(master);

    // Snarling breath & jaw air rush
    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    const nFilter = ctx.createBiquadFilter();
    nFilter.type = 'bandpass';
    nFilter.frequency.setValueAtTime(600, now);
    nFilter.frequency.linearRampToValueAtTime(1550, now + 0.24);
    nFilter.frequency.exponentialRampToValueAtTime(420, now + dur);
    nFilter.Q.setValueAtTime(1.6, now);

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.01, now);
    nGain.gain.linearRampToValueAtTime(0.32, now + 0.16);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    noise.connect(nFilter);
    nFilter.connect(nGain);
    nGain.connect(master);

    // Deep chest sub-weight
    const sub = ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(68, now);
    sub.frequency.exponentialRampToValueAtTime(36, now + dur);
    const subGain = ctx.createGain();
    subGain.gain.setValueAtTime(0.38, now);
    sub.connect(subGain);
    subGain.connect(master);

    const allNodes: AudioScheduledSourceNode[] = [osc1, osc2, lfo, noise, sub];
    this.activeRoarNodes = { gain: master, nodes: allNodes };

    allNodes.forEach((n) => {
      n.start(now);
      n.stop(now + dur + 0.05);
    });

    osc1.onended = () => {
      if (this.activeRoarNodes?.gain === master) {
        this.activeRoarNodes = null;
      }
    };
  }

  public stopPantherRoar(): void {
    if (!this.activeRoarNodes || !this.ctx) return;
    const now = this.ctx.currentTime;
    const { gain, nodes } = this.activeRoarNodes;
    try {
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(Math.max(0.0001, gain.gain.value), now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
      nodes.forEach((n) => {
        try {
          n.stop(now + 0.14);
        } catch {
          // Ignore already stopped
        }
      });
    } catch {
      // Ignore cleanup errors
    }
    this.activeRoarNodes = null;
  }

  // Punchy 808 luxury fashion sub-bass impact
  public playSceneImpact(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.09);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.45);

    const punchGain = ctx.createGain();
    punchGain.gain.setValueAtTime(0.001, now);
    punchGain.gain.linearRampToValueAtTime(0.5, now + 0.008);
    punchGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);

    osc.connect(punchGain);
    punchGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.58);

    const snap = ctx.createOscillator();
    snap.type = 'triangle';
    snap.frequency.setValueAtTime(340, now);
    snap.frequency.exponentialRampToValueAtTime(90, now + 0.04);

    const snapGain = ctx.createGain();
    snapGain.gain.setValueAtTime(0.24, now);
    snapGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
    snap.connect(snapGain);
    snapGain.connect(ctx.destination);
    snap.start(now);
    snap.stop(now + 0.055);
  }

  // Sharp studio strobe flash + mechanical Leica shutter cut
  public playShutterCut(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    [0, 0.026].forEach((offset, idx) => {
      const t = now + offset;
      const noise = ctx.createBufferSource();
      noise.buffer = this.getNoiseBuffer(ctx);

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(idx === 0 ? 3400 : 2500, t);
      bp.Q.setValueAtTime(3.2, t);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.22, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.028);

      noise.connect(bp);
      bp.connect(gain);
      gain.connect(ctx.destination);
      noise.start(t);
      noise.stop(t + 0.032);
    });

    const sub = ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(140, now);
    sub.frequency.exponentialRampToValueAtTime(48, now + 0.09);
    const sGain = ctx.createGain();
    sGain.gain.setValueAtTime(0.24, now);
    sGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
    sub.connect(sGain);
    sGain.connect(ctx.destination);
    sub.start(now);
    sub.stop(now + 0.12);
  }

  // Brushed metallic Riri zipper glide
  public playZipperPull(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2200, now);
    bp.frequency.exponentialRampToValueAtTime(5800, now + 0.14);
    bp.Q.setValueAtTime(5.5, now);

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.001, now);
    nGain.gain.linearRampToValueAtTime(0.18, now + 0.02);
    nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);

    noise.connect(bp);
    bp.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.16);

    for (let i = 0; i < 5; i++) {
      const t = now + i * 0.022;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(3200 + i * 380, t);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.055, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.012);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.014);
    }
  }

  // Minimal luxury ceramic/brass click
  public playDetentClick(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1550, now);
    osc.frequency.exponentialRampToValueAtTime(360, now + 0.014);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.018);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.02);
  }

  // Deep satin box thud + crystalline clasp ping for Add to Bag
  public playBagAdd(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    const thud = ctx.createOscillator();
    thud.type = 'sine';
    thud.frequency.setValueAtTime(145, now);
    thud.frequency.exponentialRampToValueAtTime(48, now + 0.14);
    const tGain = ctx.createGain();
    tGain.gain.setValueAtTime(0.36, now);
    tGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
    thud.connect(tGain);
    tGain.connect(ctx.destination);
    thud.start(now);
    thud.stop(now + 0.18);

    [1318.5, 1975.5].forEach((freq, i) => {
      const bell = ctx.createOscillator();
      bell.type = 'sine';
      bell.frequency.setValueAtTime(freq, now + 0.015 + i * 0.02);
      const bGain = ctx.createGain();
      bGain.gain.setValueAtTime(0.075, now + 0.015 + i * 0.02);
      bGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
      bell.connect(bGain);
      bGain.connect(ctx.destination);
      bell.start(now + 0.015 + i * 0.02);
      bell.stop(now + 0.3);
    });
  }

  // Velvet air sweep for drawers & section scrolls
  public playWhoosh(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(240, now);
    filter.frequency.exponentialRampToValueAtTime(1450, now + 0.11);
    filter.frequency.exponentialRampToValueAtTime(320, now + 0.28);
    filter.Q.setValueAtTime(1.5, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.13, now + 0.07);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.29);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.31);
  }

  // Warm Milanese minor-9th chord swell on confirmed order
  public playOrderConfirm(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const freqs = [110, 164.81, 246.94, 261.63];

    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + idx * 0.04);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1100, now + idx * 0.04);
      filter.frequency.exponentialRampToValueAtTime(320, now + 1.35);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, now + idx * 0.04);
      gain.gain.linearRampToValueAtTime(0.09, now + idx * 0.04 + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.4);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.04);
      osc.stop(now + 1.45);
    });
  }

  // Synced 128 BPM punchy fashion-film bass & cowbell groove matching the video energy
  public startRunwayBeat(): void {
    if (!this.enabled || this.beatActive) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.beatActive = true;
    this.beatStep = 0;

    // Bassline pitch pattern (D2 - D2 - F2 - G2)
    const bassNotes = [73.42, 73.42, 87.31, 98.0];

    const triggerStep = () => {
      if (!this.enabled || !this.beatActive || !this.ctx) return;
      const now = this.ctx.currentTime;
      const step = this.beatStep % 16;

      // Punchy 4-on-the-floor kick on steps 0, 4, 8, 12
      if (step % 4 === 0) {
        const kick = this.ctx.createOscillator();
        kick.type = 'sine';
        kick.frequency.setValueAtTime(145, now);
        kick.frequency.exponentialRampToValueAtTime(42, now + 0.085);

        const kGain = this.ctx.createGain();
        kGain.gain.setValueAtTime(0.24, now);
        kGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);

        kick.connect(kGain);
        kGain.connect(this.ctx.destination);
        kick.start(now);
        kick.stop(now + 0.24);
      }

      // Driving off-beat sub bass on steps 2, 6, 10, 14
      if (step % 4 === 2) {
        const note = bassNotes[Math.floor(step / 4) % bassNotes.length];
        const bass = this.ctx.createOscillator();
        bass.type = 'triangle';
        bass.frequency.setValueAtTime(note, now);

        const lp = this.ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(420, now);

        const bGain = this.ctx.createGain();
        bGain.gain.setValueAtTime(0.14, now);
        bGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);

        bass.connect(lp);
        lp.connect(bGain);
        bGain.connect(this.ctx.destination);
        bass.start(now);
        bass.stop(now + 0.2);
      }

      // Crisp metallic percussion tick on odd steps
      if (step % 2 === 1) {
        const noise = this.ctx.createBufferSource();
        noise.buffer = this.getNoiseBuffer(this.ctx);
        const hp = this.ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.setValueAtTime(6400, now);

        const hGain = this.ctx.createGain();
        hGain.gain.setValueAtTime(step % 4 === 3 ? 0.06 : 0.03, now);
        hGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.035);

        noise.connect(hp);
        hp.connect(hGain);
        hGain.connect(this.ctx.destination);
        noise.start(now);
        noise.stop(now + 0.04);
      }

      this.beatStep++;
    };

    triggerStep();
    // 128 BPM sixteenth-note interval (~117ms)
    this.beatTimer = window.setInterval(triggerStep, 117);
  }

  public stopRunwayBeat(): void {
    this.beatActive = false;
    if (this.beatTimer !== null) {
      window.clearInterval(this.beatTimer);
      this.beatTimer = null;
    }
  }
}

export const soundEngine = new MilanistSoundEngine();
