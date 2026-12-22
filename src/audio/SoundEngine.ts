/**
 * Zero-asset procedural Web Audio API sound designer & Vintage Hotel Radio (Rádio Saudade).
 * Features 4 distinct 1940s Transylvania Hotel compositions (Waltz, Bolero, Tango, Seresta)
 * through a warm AM vacuum-tube EQ + vinyl crackle chain, plus tailored arrangements
 * for LAST STOP, Frequência Nacional, and Valterra.
 */

interface MusicalStep {
  bass?: number;
  chord?: number[];
  melody?: number | null;
  brush?: boolean;
  staccato?: boolean;
}

interface TrackSpec {
  id: string;
  stepMs: number;
  filterHz: number;
  leadWave: OscillatorType;
  chordWave: OscillatorType;
  steps: MusicalStep[];
}

const TRACK_LIBRARY: Record<string, TrackSpec> = {
  // 56.3 MHz — 3/4 Nostalgic Transylvania Ballroom Waltz (Dm)
  'radio-saudade': {
    id: 'radio-saudade',
    stepMs: 520,
    filterHz: 2200,
    leadWave: 'sine',
    chordWave: 'triangle',
    steps: [
      { bass: 146.83, melody: 587.33 },
      { chord: [293.66, 349.23, 440.0], melody: 523.25 },
      { chord: [293.66, 349.23, 440.0], melody: 440.0 },
      { bass: 146.83, melody: 466.16 },
      { chord: [293.66, 349.23, 440.0], melody: 440.0 },
      { chord: [293.66, 349.23, 440.0], melody: 349.23 },
      { bass: 196.0, melody: 392.0 },
      { chord: [293.66, 392.0, 466.16], melody: 466.16 },
      { chord: [293.66, 392.0, 466.16], melody: 587.33 },
      { bass: 110.0, melody: 554.37 },
      { chord: [277.18, 329.63, 440.0], melody: null },
      { chord: [277.18, 329.63, 440.0], melody: 440.0 },
      { bass: 116.54, melody: 587.33 },
      { chord: [293.66, 349.23, 466.16], melody: 659.25 },
      { chord: [293.66, 349.23, 466.16], melody: 698.46 },
      { bass: 196.0, melody: 587.33 },
      { chord: [293.66, 392.0, 466.16], melody: 466.16 },
      { chord: [293.66, 392.0, 466.16], melody: 392.0 },
      { bass: 164.81, melody: 493.88 },
      { chord: [246.94, 329.63, 415.3], melody: 440.0 },
      { chord: [246.94, 329.63, 415.3], melody: 415.3 },
      { bass: 110.0, melody: 440.0 },
      { chord: [277.18, 329.63, 392.0], melody: 523.25 },
      { chord: [277.18, 329.63, 392.0], melody: 554.37 }
    ]
  },

  // 56.5 MHz — Midnight Hotel Lobby Bolero (Am · slow 4/4 syncopated eighth feel)
  'radio-bolero': {
    id: 'radio-bolero',
    stepMs: 360,
    filterHz: 1950,
    leadWave: 'sine',
    chordWave: 'triangle',
    steps: [
      // Bar 1: Am7
      { bass: 110.0, chord: [261.63, 329.63, 392.0], melody: 523.25, brush: true },
      { melody: null },
      { brush: true, melody: 493.88 },
      { bass: 164.81, melody: 440.0 },
      { chord: [261.63, 329.63, 392.0], melody: 392.0, brush: true },
      { melody: null },
      { bass: 164.81, brush: true },
      { melody: 440.0 },
      // Bar 2: Dm7
      { bass: 146.83, chord: [261.63, 349.23, 440.0], melody: 587.33, brush: true },
      { melody: null },
      { brush: true, melody: 523.25 },
      { bass: 110.0, melody: 440.0 },
      { chord: [261.63, 349.23, 440.0], melody: 349.23, brush: true },
      { melody: null },
      { bass: 110.0, brush: true },
      { melody: 392.0 },
      // Bar 3: E7
      { bass: 164.81, chord: [246.94, 311.13, 415.3], melody: 493.88, brush: true },
      { melody: null },
      { brush: true, melody: 440.0 },
      { bass: 123.47, melody: 415.3 },
      { chord: [246.94, 329.63, 415.3], melody: 329.63, brush: true },
      { melody: null },
      { bass: 123.47, brush: true },
      { melody: 415.3 },
      // Bar 4: Am -> E7 turnaround
      { bass: 110.0, chord: [261.63, 329.63, 440.0], melody: 440.0, brush: true },
      { melody: null },
      { brush: true, melody: 523.25 },
      { bass: 164.81, melody: 493.88 },
      { chord: [246.94, 329.63, 415.3], melody: 415.3, brush: true },
      { melody: null },
      { bass: 164.81, brush: true },
      { melody: 493.88 }
    ]
  },

  // 56.8 MHz — Transylvania Guest Tango (Em · sharp marcato habanera pulse)
  'radio-tango': {
    id: 'radio-tango',
    stepMs: 310,
    filterHz: 2450,
    leadWave: 'sawtooth',
    chordWave: 'triangle',
    steps: [
      // Bar 1: Em
      { bass: 164.81, chord: [246.94, 329.63, 392.0], melody: 493.88, staccato: true },
      { melody: null },
      { melody: 493.88, staccato: true },
      { bass: 123.47, chord: [246.94, 329.63, 392.0], melody: 523.25, staccato: true },
      { bass: 164.81, melody: 493.88, brush: true },
      { melody: 440.0 },
      { bass: 123.47, chord: [246.94, 329.63, 392.0], melody: 392.0, staccato: true },
      { melody: null },
      // Bar 2: Am
      { bass: 110.0, chord: [261.63, 329.63, 440.0], melody: 523.25, staccato: true },
      { melody: null },
      { melody: 523.25, staccato: true },
      { bass: 164.81, chord: [261.63, 329.63, 440.0], melody: 587.33, staccato: true },
      { bass: 110.0, melody: 523.25, brush: true },
      { melody: 493.88 },
      { bass: 164.81, chord: [261.63, 329.63, 440.0], melody: 440.0, staccato: true },
      { melody: null },
      // Bar 3: B7 dramatic tension
      { bass: 123.47, chord: [246.94, 311.13, 369.99], melody: 466.16, staccato: true },
      { melody: 493.88 },
      { melody: 523.25, staccato: true },
      { bass: 185.0, chord: [246.94, 311.13, 369.99], melody: 493.88, staccato: true },
      { bass: 123.47, melody: 369.99, brush: true },
      { melody: 392.0 },
      { bass: 185.0, chord: [246.94, 311.13, 369.99], melody: 466.16, staccato: true },
      { melody: null },
      // Bar 4: Em resolution
      { bass: 164.81, chord: [246.94, 329.63, 392.0], melody: 329.63, staccato: true },
      { melody: null },
      { chord: [246.94, 329.63, 392.0], melody: 392.0, staccato: true },
      { bass: 123.47, melody: 493.88 },
      { bass: 164.81, chord: [246.94, 329.63, 392.0], melody: 659.25, staccato: true },
      { melody: null },
      { bass: 123.47, melody: 493.88, staccato: true },
      { melody: null }
    ]
  },

  // 57.1 MHz — Late-Night Elevator Seresta / Velvet Lounge (Cm)
  'radio-seresta': {
    id: 'radio-seresta',
    stepMs: 430,
    filterHz: 1850,
    leadWave: 'triangle',
    chordWave: 'sine',
    steps: [
      { bass: 130.81, chord: [261.63, 311.13, 392.0, 466.16], melody: 523.25, brush: true },
      { melody: 587.33 },
      { bass: 196.0, melody: 622.25, brush: true },
      { chord: [261.63, 311.13, 392.0], melody: 587.33 },
      { bass: 174.61, chord: [261.63, 349.23, 415.3], melody: 523.25, brush: true },
      { melody: 466.16 },
      { bass: 130.81, melody: 415.3, brush: true },
      { chord: [261.63, 349.23, 415.3], melody: 392.0 },
      { bass: 155.56, chord: [233.08, 311.13, 392.0], melody: 466.16, brush: true },
      { melody: 523.25 },
      { bass: 116.54, melody: 466.16, brush: true },
      { chord: [233.08, 311.13, 392.0], melody: 392.0 },
      { bass: 196.0, chord: [246.94, 311.13, 392.0], melody: 493.88, brush: true },
      { melody: 466.16 },
      { bass: 146.83, chord: [246.94, 349.23, 392.0], melody: 392.0, brush: true },
      { melody: 466.16 }
    ]
  },

  // 88.7 MHz — LAST STOP · The Fading Waltz (haunting sparse 3/4)
  'last-stop-ost': {
    id: 'last-stop-ost',
    stepMs: 560,
    filterHz: 1650,
    leadWave: 'sine',
    chordWave: 'sine',
    steps: [
      { bass: 130.81, melody: 523.25 },
      { chord: [261.63, 311.13], melody: null },
      { chord: [261.63, 392.0], melody: 466.16 },
      { bass: 116.54, melody: 392.0 },
      { chord: [233.08, 311.13], melody: null },
      { melody: 349.23 },
      { bass: 103.83, melody: 311.13 },
      { chord: [207.65, 311.13], melody: null },
      { melody: null },
      { bass: 98.0, melody: 293.66 },
      { chord: [196.0, 293.66], melody: 392.0 },
      { melody: null }
    ]
  },

  // 101.9 MHz — Frequência Nacional · 1979 Basement Bossa
  'frequencia-ost': {
    id: 'frequencia-ost',
    stepMs: 300,
    filterHz: 2300,
    leadWave: 'triangle',
    chordWave: 'sine',
    steps: [
      { bass: 146.83, chord: [261.63, 329.63, 392.0], melody: 440.0, brush: true },
      { melody: null },
      { chord: [261.63, 329.63, 392.0], melody: 493.88 },
      { bass: 220.0, brush: true },
      { chord: [261.63, 329.63, 392.0], melody: 523.25 },
      { melody: 493.88, brush: true },
      { bass: 146.83, chord: [261.63, 329.63, 392.0], melody: 440.0 },
      { melody: null, brush: true },
      { bass: 196.0, chord: [246.94, 329.63, 392.0], melody: 392.0, brush: true },
      { melody: null },
      { chord: [246.94, 329.63, 392.0], melody: 440.0 },
      { bass: 146.83, brush: true },
      { chord: [246.94, 329.63, 392.0], melody: 493.88 },
      { melody: 440.0, brush: true },
      { bass: 196.0, chord: [246.94, 329.63, 392.0], melody: 392.0 },
      { melody: null, brush: true }
    ]
  },

  // 66.6 MHz — Valterra · Dark Medieval Dorian Ostinato
  'torment-ost': {
    id: 'torment-ost',
    stepMs: 340,
    filterHz: 2100,
    leadWave: 'sawtooth',
    chordWave: 'triangle',
    steps: [
      { bass: 146.83, chord: [220.0, 293.66], melody: 293.66, staccato: true },
      { melody: 329.63, staccato: true },
      { melody: 349.23, staccato: true },
      { bass: 130.81, chord: [196.0, 261.63], melody: 440.0, staccato: true },
      { melody: 392.0, staccato: true },
      { melody: 349.23, staccato: true },
      { bass: 116.54, chord: [174.61, 233.08], melody: 329.63, staccato: true },
      { bass: 110.0, chord: [164.81, 220.0], melody: 293.66, staccato: true }
    ]
  }
};

const HOTEL_PLAYLIST = ['radio-saudade', 'radio-bolero', 'radio-tango', 'radio-seresta'];

export class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = false;
  private radioActive = false;
  private activeStationId: string | null = null;
  private radioNodes: { stop: () => void; duck: (level: number) => void } | null = null;
  private analyser: AnalyserNode | null = null;

  public isEnabled(): boolean {
    return this.enabled;
  }

  public isRadioPlaying(): boolean {
    return this.radioActive;
  }

  public getActiveStationId(): string | null {
    return this.activeStationId;
  }

  public getAnalyser(): AnalyserNode | null {
    return this.analyser;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 128;
      this.analyser.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public toggle(): boolean {
    this.enabled = !this.enabled;
    if (this.enabled) {
      this.ensureContext();
      this.playTrack('radio-saudade', true);
    } else {
      this.stopRadio();
    }
    return this.enabled;
  }

  public enableSilent(): void {
    this.enabled = true;
    this.ensureContext();
  }

  public playHover(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.exponentialRampToValueAtTime(980, now + 0.032);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.025, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.05);
  }

  public playClick(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.065);

    gain.gain.setValueAtTime(0.075, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  public playTvSwitch(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    if (this.radioNodes) {
      this.radioNodes.duck(0.28);
      window.setTimeout(() => this.radioNodes?.duck(1.0), 170);
    }

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const og = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(68, now + 0.045);
    og.gain.setValueAtTime(0.08, now);
    og.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
    osc.connect(og);
    og.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.06);

    const len = Math.floor(ctx.sampleRate * 0.15);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      ch[i] = (Math.random() * 2 - 1) * (1 - i / len) * 0.25;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.value = 2400;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.09, now);
    ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);
    noise.connect(hp);
    hp.connect(ng);
    ng.connect(ctx.destination);
    noise.start(now);
  }

  public playQuack(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(590, now + 0.04);
    osc.frequency.exponentialRampToValueAtTime(290, now + 0.17);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1150, now);
    filter.frequency.exponentialRampToValueAtTime(1800, now + 0.05);
    filter.frequency.exponentialRampToValueAtTime(720, now + 0.17);
    filter.Q.value = 4.2;

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.21);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.23);
  }

  public startRadio(stationId: string, _baseHz?: number, _chord?: number[]): void {
    const isHotelTrack = HOTEL_PLAYLIST.includes(stationId);
    this.playTrack(stationId, isHotelTrack);
  }

  /**
   * Plays any composition from TRACK_LIBRARY through the warm vintage AM radio + vinyl chain.
   * When autoCycleHotel is true, smoothly cycles through all 4 Rádio Saudade hotel tunes!
   */
  public playTrack(stationId: string, autoCycleHotel = false): void {
    const spec = TRACK_LIBRARY[stationId] || TRACK_LIBRARY['radio-saudade'];

    this.stopRadio();
    this.enabled = true;
    const ctx = this.ensureContext();
    if (!ctx || !this.analyser) return;

    const masterGain = ctx.createGain();
    const baseVolume = 0.165;
    masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    masterGain.gain.linearRampToValueAtTime(baseVolume, ctx.currentTime + 0.45);

    // Vintage 1940s AM tube radio EQ chain
    const highpass = ctx.createBiquadFilter();
    highpass.type = 'highpass';
    highpass.frequency.value = 175;

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = spec.filterHz;
    lowpass.Q.value = 1.1;

    const warmPeak = ctx.createBiquadFilter();
    warmPeak.type = 'peaking';
    warmPeak.frequency.value = 820;
    warmPeak.gain.value = 3.0;
    warmPeak.Q.value = 0.9;

    highpass.connect(warmPeak);
    warmPeak.connect(lowpass);
    lowpass.connect(masterGain);
    masterGain.connect(this.analyser);

    // Subtle vinyl crackle & radio room tone
    const noiseLen = ctx.sampleRate * 3;
    const noiseBuf = ctx.createBuffer(1, noiseLen, ctx.sampleRate);
    const nd = noiseBuf.getChannelData(0);
    for (let i = 0; i < noiseLen; i++) {
      const dust = Math.random() < 0.0018 ? (Math.random() - 0.5) * 0.42 : 0;
      nd[i] = (Math.random() * 2 - 1) * 0.017 + dust;
    }
    const vinyl = ctx.createBufferSource();
    vinyl.buffer = noiseBuf;
    vinyl.loop = true;
    const vinylGain = ctx.createGain();
    vinylGain.gain.value = 0.23;
    vinyl.connect(vinylGain);
    vinylGain.connect(highpass);
    vinyl.start();

    // Soft brushed percussion burst for Bolero / Seresta / Bossa
    const brushBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.07), ctx.sampleRate);
    const bd = brushBuf.getChannelData(0);
    for (let i = 0; i < bd.length; i++) {
      bd[i] = (Math.random() * 2 - 1) * (1 - i / bd.length);
    }

    const playBrush = () => {
      if (!this.ctx || !this.radioActive) return;
      const src = this.ctx.createBufferSource();
      src.buffer = brushBuf;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 2600;
      const bg = this.ctx.createGain();
      bg.gain.value = 0.065;
      src.connect(bp);
      bp.connect(bg);
      bg.connect(highpass);
      src.start();
    };

    const playNote = (
      freq: number,
      type: OscillatorType,
      vol: number,
      dur: number,
      vibrato = false
    ) => {
      if (!this.ctx || !this.radioActive) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = type;
      const wow = 1 + Math.sin(now * 0.72) * 0.0022;
      osc.frequency.setValueAtTime(freq * wow, now);

      if (vibrato) {
        const lfo = this.ctx.createOscillator();
        const lg = this.ctx.createGain();
        lfo.frequency.value = 5.1;
        lg.gain.value = freq * 0.008;
        lfo.connect(lg);
        lg.connect(osc.frequency);
        lfo.start(now);
        lfo.stop(now + dur + 0.05);
      }

      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(vol, now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      osc.connect(g);
      g.connect(highpass);
      osc.start(now);
      osc.stop(now + dur + 0.04);
    };

    let tick = 0;
    const totalStepsBeforeNext = spec.steps.length * 2; // 2 full loops before cycling hotel station

    const triggerStep = () => {
      if (autoCycleHotel && tick >= totalStepsBeforeNext) {
        const idx = HOTEL_PLAYLIST.indexOf(spec.id);
        const nextId = HOTEL_PLAYLIST[(idx + 1) % HOTEL_PLAYLIST.length];
        this.playTvSwitch();
        this.playTrack(nextId, true);
        document.dispatchEvent(new CustomEvent('sfx-state-changed', { detail: { enabled: true } }));
        return;
      }

      const step = spec.steps[tick % spec.steps.length];
      const durScale = step.staccato ? 0.55 : 1.0;
      const baseDur = (spec.stepMs / 1000) * 1.12 * durScale;

      if (step.bass) {
        playNote(step.bass, 'triangle', 0.4, baseDur * 1.05, false);
        playNote(step.bass * 0.5, 'sine', 0.2, baseDur, false);
      }
      if (step.chord) {
        step.chord.forEach((f) => {
          playNote(f, spec.chordWave, 0.085, baseDur * 0.85, false);
        });
      }
      if (step.melody) {
        const leadVol = spec.leadWave === 'sawtooth' ? 0.095 : 0.18;
        playNote(step.melody, spec.leadWave, leadVol, baseDur * 1.25, !step.staccato);
        playNote(step.melody * 0.5, 'triangle', 0.045, baseDur, false);
      }
      if (step.brush) {
        playBrush();
      }

      tick++;
    };

    this.radioActive = true;
    this.activeStationId = spec.id;
    triggerStep();
    const interval = window.setInterval(triggerStep, spec.stepMs);

    this.radioNodes = {
      duck: (level: number) => {
        try {
          masterGain.gain.setTargetAtTime(baseVolume * level, ctx.currentTime, 0.03);
        } catch {
          // noop
        }
      },
      stop: () => {
        window.clearInterval(interval);
        try {
          masterGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.06);
          setTimeout(() => {
            try {
              vinyl.stop();
            } catch {
              /* noop */
            }
            masterGain.disconnect();
          }, 220);
        } catch {
          // noop
        }
      }
    };
  }

  public stopRadio(): void {
    if (this.radioNodes) {
      this.radioNodes.stop();
      this.radioNodes = null;
    }
    this.radioActive = false;
    this.activeStationId = null;
  }
}

export const soundEngine = new SoundEngine();
