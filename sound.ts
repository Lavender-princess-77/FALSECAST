import { WeatherType } from './types';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private sfxGain: GainNode | null = null;
  private ambienceMasterGain: GainNode | null = null;
  private oceanGain: GainNode | null = null;
  private rainGain: GainNode | null = null;
  private windGain: GainNode | null = null;
  private ambienceStarted = false;
  private gullTimer: number | null = null;
  private festivalMusicTimer: number | null = null;
  private festivalMode = false;
  private festivalBeat = 0;

  private muted = false;
  private ambienceVolume = 0.55;
  private sfxVolume = 0.75;
  private currentWeather: WeatherType = 'SUNNY';
  private paused = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();

        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = this.muted ? 0 : this.sfxVolume;
        this.sfxGain.connect(this.ctx.destination);

        this.ambienceMasterGain = this.ctx.createGain();
        this.ambienceMasterGain.gain.value = this.effectiveAmbienceGain();
        this.ambienceMasterGain.connect(this.ctx.destination);
      }

      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }

      if (!this.ambienceStarted) {
        this.initAmbienceNodes(this.ctx);
      }

      return this.ctx;
    } catch {
      return null;
    }
  }

  private effectiveAmbienceGain(): number {
    if (this.muted || this.paused) return 0;
    return this.ambienceVolume * 0.45;
  }

  private createNoiseBuffer(ctx: AudioContext, seconds = 3): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.04 * white) / 1.04;
      data[i] = lastOut * 2.4;
    }
    return buffer;
  }

  private initAmbienceNodes(ctx: AudioContext): void {
    if (this.ambienceStarted || !this.ambienceMasterGain) return;
    try {
      this.ambienceStarted = true;
      const noiseBuf = this.createNoiseBuffer(ctx, 4);

      // 1. Ocean Waves (low-passed surf modulated by slow wave LFO)
      const oceanSource = ctx.createBufferSource();
      oceanSource.buffer = noiseBuf;
      oceanSource.loop = true;

      const oceanFilter = ctx.createBiquadFilter();
      oceanFilter.type = 'lowpass';
      oceanFilter.frequency.value = 380;

      this.oceanGain = ctx.createGain();
      this.oceanGain.gain.value = 0.22;

      const waveLfo = ctx.createOscillator();
      waveLfo.type = 'sine';
      waveLfo.frequency.value = 0.14;
      const waveLfoGain = ctx.createGain();
      waveLfoGain.gain.value = 0.1;
      waveLfo.connect(waveLfoGain);
      waveLfoGain.connect(this.oceanGain.gain);

      oceanSource.connect(oceanFilter);
      oceanFilter.connect(this.oceanGain);
      this.oceanGain.connect(this.ambienceMasterGain);
      oceanSource.start();
      waveLfo.start();

      // 2. Coastal Wind (band-passed gentle gust swell)
      const windSource = ctx.createBufferSource();
      windSource.buffer = noiseBuf;
      windSource.loop = true;

      const windFilter = ctx.createBiquadFilter();
      windFilter.type = 'bandpass';
      windFilter.frequency.value = 540;
      windFilter.Q.value = 1.4;

      this.windGain = ctx.createGain();
      this.windGain.gain.value = this.targetWindLevel();

      const windLfo = ctx.createOscillator();
      windLfo.type = 'sine';
      windLfo.frequency.value = 0.22;
      const windLfoGain = ctx.createGain();
      windLfoGain.gain.value = 0.03;
      windLfo.connect(windLfoGain);
      windLfoGain.connect(windFilter.frequency);

      windSource.connect(windFilter);
      windFilter.connect(this.windGain);
      this.windGain.connect(this.ambienceMasterGain);
      windSource.start();
      windLfo.start();

      // 3. Rain Ambience (soft crisp patter when actualWeather === 'RAIN')
      const rainSource = ctx.createBufferSource();
      rainSource.buffer = noiseBuf;
      rainSource.loop = true;

      const rainFilter = ctx.createBiquadFilter();
      rainFilter.type = 'highpass';
      rainFilter.frequency.value = 1650;

      this.rainGain = ctx.createGain();
      this.rainGain.gain.value = this.targetRainLevel();

      rainSource.connect(rainFilter);
      rainFilter.connect(this.rainGain);
      this.rainGain.connect(this.ambienceMasterGain);
      rainSource.start();

      // 4. Periodic distant seagulls
      this.scheduleGullCall();
    } catch {
      // Audio failure must never disrupt gameplay
    }
  }

  private targetWindLevel(): number {
    if (this.currentWeather === 'WIND') return 0.26;
    if (this.currentWeather === 'FOG') return 0.09;
    return 0.06;
  }

  private targetRainLevel(): number {
    return this.currentWeather === 'RAIN' ? 0.28 : 0.0001;
  }

  private syncGains(): void {
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      if (this.sfxGain) {
        this.sfxGain.gain.setTargetAtTime(this.muted ? 0 : this.sfxVolume, now, 0.04);
      }
      if (this.ambienceMasterGain) {
        this.ambienceMasterGain.gain.setTargetAtTime(this.effectiveAmbienceGain(), now, 0.18);
      }
      if (this.windGain) {
        this.windGain.gain.setTargetAtTime(this.targetWindLevel(), now, 0.25);
      }
      if (this.rainGain) {
        this.rainGain.gain.setTargetAtTime(this.targetRainLevel(), now, 0.25);
      }
    } catch {
      // ignore
    }
  }

  private scheduleGullCall(): void {
    if (typeof window === 'undefined') return;
    if (this.gullTimer !== null) {
      window.clearTimeout(this.gullTimer);
    }
    const nextMs = 9500 + Math.random() * 11000;
    this.gullTimer = window.setTimeout(() => {
      if (
        !this.muted &&
        !this.paused &&
        !this.festivalMode &&
        this.ambienceVolume > 0.05 &&
        this.currentWeather !== 'RAIN'
      ) {
        this.playSeagull();
      }
      this.scheduleGullCall();
    }, nextMs);
  }

  private playSeagull(): void {
    if (!this.ctx || !this.ambienceMasterGain || this.muted || this.paused) return;
    try {
      const now = this.ctx.currentTime;
      for (let i = 0; i < 2; i++) {
        const start = now + i * 0.24;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1450 + i * 110, start);
        osc.frequency.exponentialRampToValueAtTime(1920, start + 0.07);
        osc.frequency.exponentialRampToValueAtTime(1180, start + 0.19);
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.linearRampToValueAtTime(0.035, start + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.2);
        osc.connect(gain);
        gain.connect(this.ambienceMasterGain);
        osc.start(start);
        osc.stop(start + 0.22);
      }
    } catch {
      // ignore
    }
  }

  public unlock(): void {
    this.ensureContext();
    this.syncGains();
  }

  public setActualWeather(weather: WeatherType): void {
    this.currentWeather = weather;
    this.syncGains();
  }

  public setPaused(paused: boolean): void {
    this.paused = paused;
    this.syncGains();
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    this.syncGains();
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    if (!this.muted) {
      this.ensureContext();
      this.syncGains();
      this.playClick();
    } else {
      this.syncGains();
    }
    return this.muted;
  }

  public getAmbienceVolume(): number {
    return this.ambienceVolume;
  }

  public setAmbienceVolume(vol: number): void {
    this.ambienceVolume = Math.max(0, Math.min(1, vol));
    this.ensureContext();
    this.syncGains();
  }

  public getSfxVolume(): number {
    return this.sfxVolume;
  }

  public setSfxVolume(vol: number): void {
    this.sfxVolume = Math.max(0, Math.min(1, vol));
    this.ensureContext();
    this.syncGains();
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainPeak = 0.08,
    delay = 0,
    endFreq?: number
  ): void {
    if (this.muted || this.sfxVolume <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;

    try {
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== undefined) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
      }

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {
      // ignore audio failures
    }
  }

  private playNoiseBurst(duration: number, filterFreq: number, peak = 0.04, delay = 0): void {
    if (this.muted || this.sfxVolume <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;

    try {
      const now = ctx.currentTime + delay;
      const src = ctx.createBufferSource();
      src.buffer = this.createNoiseBuffer(ctx, Math.max(0.2, duration + 0.05));
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = filterFreq;
      filter.Q.value = 1.6;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(peak, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxGain);
      src.start(now);
      src.stop(now + duration + 0.02);
    } catch {
      // ignore
    }
  }

  public playClick(): void {
    this.playTone(540, 0.065, 'triangle', 0.065, 0, 640);
  }

  public playInspectNpc(): void {
    this.playTone(523.25, 0.09, 'sine', 0.06, 0);
    this.playTone(659.25, 0.12, 'triangle', 0.065, 0.055);
  }

  public playInspectObject(): void {
    this.playTone(392, 0.075, 'triangle', 0.065, 0, 480);
    this.playTone(587.33, 0.09, 'sine', 0.045, 0.045);
  }

  public playNotebook(): void {
    this.playNoiseBurst(0.09, 2200, 0.045, 0);
    this.playTone(440, 0.08, 'sine', 0.04, 0.02, 520);
  }

  public playSelectForecast(): void {
    this.playNoiseBurst(0.04, 1500, 0.03, 0);
    this.playTone(460, 0.08, 'sine', 0.06, 0, 580);
  }

  public playBroadcast(): void {
    // Radio static sweep + coastal station 4-note forecast chime
    this.playNoiseBurst(0.14, 1800, 0.045, 0);
    this.playTone(523.25, 0.15, 'triangle', 0.07, 0.06);
    this.playTone(659.25, 0.15, 'triangle', 0.07, 0.16);
    this.playTone(783.99, 0.26, 'sine', 0.08, 0.27);
    this.playTone(1046.5, 0.34, 'sine', 0.045, 0.38);
  }

  public playDominoStep(stepIndex = 0): void {
    const scale = [523.25, 587.33, 659.25, 783.99, 880];
    const freq = scale[Math.min(stepIndex, scale.length - 1)];
    this.playTone(freq, 0.13, 'triangle', 0.065, 0, freq * 1.08);
  }

  public playReaction(): void {
    this.playTone(620, 0.11, 'sine', 0.06, 0, 740);
  }

  public playObjectiveDone(): void {
    this.playTone(587.33, 0.14, 'triangle', 0.075, 0);
    this.playTone(880, 0.26, 'sine', 0.085, 0.1);
  }

  public playLevelWin(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.28, 'triangle', 0.08, idx * 0.1);
    });
  }

  public playLevelFail(): void {
    this.playTone(349.23, 0.24, 'triangle', 0.07, 0);
    this.playTone(311.13, 0.24, 'triangle', 0.07, 0.18);
    this.playTone(261.63, 0.42, 'sine', 0.08, 0.36);
  }

  public playFestivalFanfare(): void {
    const chord = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.5];
    chord.forEach((n, idx) => {
      this.playTone(n, 0.55, 'sine', 0.065, idx * 0.095);
    });
  }

  private playFestivalNote(freq: number, duration: number, type: OscillatorType, gainPeak: number): void {
    if (this.muted || this.paused || this.ambienceVolume <= 0.01) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.ambienceMasterGain) return;

    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(gainPeak, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(this.ambienceMasterGain);
      osc.start(now);
      osc.stop(now + duration + 0.04);
    } catch {
      // ignore
    }
  }

  public startFestivalMusic(): void {
    if (typeof window === 'undefined') return;
    this.festivalMode = true;
    this.ensureContext();
    this.syncGains();
    if (this.festivalMusicTimer !== null) return;

    // Gentle coastal waltz / lantern chime progression (C -> Am7 -> Fmaj7 -> G6)
    const melody = [
      523.25, 659.25, 783.99, 659.25, 1046.5, 783.99,
      440.0, 523.25, 659.25, 523.25, 880.0, 659.25,
      349.23, 440.0, 523.25, 659.25, 783.99, 659.25,
      392.0, 493.88, 587.33, 783.99, 659.25, 587.33,
    ];
    const bassRoots = [130.81, 110.0, 174.61, 196.0];

    const step = () => {
      if (!this.festivalMode) return;
      const idx = this.festivalBeat % melody.length;
      const freq = melody[idx];
      this.playFestivalNote(freq, 0.72, 'triangle', 0.075);

      if (idx % 6 === 0) {
        const bar = Math.floor(idx / 6) % bassRoots.length;
        this.playFestivalNote(bassRoots[bar], 1.9, 'sine', 0.085);
      } else if (idx % 6 === 3) {
        this.playFestivalNote(freq * 1.5, 0.9, 'sine', 0.032);
      }

      this.festivalBeat += 1;
      this.festivalMusicTimer = window.setTimeout(step, 460);
    };

    this.festivalBeat = 0;
    this.festivalMusicTimer = window.setTimeout(step, 520);
  }

  public stopFestivalMusic(): void {
    this.festivalMode = false;
    if (typeof window !== 'undefined' && this.festivalMusicTimer !== null) {
      window.clearTimeout(this.festivalMusicTimer);
      this.festivalMusicTimer = null;
    }
  }
}

export const sound = new SoundEngine();
