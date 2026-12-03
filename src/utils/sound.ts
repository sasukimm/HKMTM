export type BgmTrackId = 'harbour' | 'studio' | 'coliseum' | 'gala';

export interface BgmTrackInfo {
  id: BgmTrackId;
  name: string;
  mood: string;
}

export const BGM_TRACKS: BgmTrackInfo[] = [
  { id: 'harbour', name: '維港霓虹夜', mood: '千禧情歌 City-Pop' },
  { id: 'studio', name: '中環錄音室', mood: '深夜爵士 R&B' },
  { id: 'coliseum', name: '紅館狂熱VIVA', mood: '電音舞曲節拍' },
  { id: 'gala', name: '星夢頒獎夜', mood: '華麗交響弦樂' },
];

class SoundEngine {
  private ctx: AudioContext | null = null;
  public enabled = true;
  public bgmWantOn = true; // Default ON!
  public bgmPlaying = false;
  public currentTrack: BgmTrackId = 'harbour';
  private stepTimer: number | null = null;
  private stepCount = 0;

  private getCtx(): AudioContext | null {
    if (!this.enabled) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.05,
    delay = 0
  ) {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  private playSoftPerc(isKick: boolean, volume = 0.035) {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    if (isKick) {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(125, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.11);
      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.14);
    } else {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(4200, now);
      gain.gain.setValueAtTime(volume * 0.35, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.035);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.04);
    }
  }

  /** Called on first user pointer/key gesture so default-ON BGM starts smoothly */
  unlockAndStartDefaultBgm() {
    if (!this.bgmWantOn || this.bgmPlaying) return;
    this.startTrack(this.currentTrack);
  }

  startTrack(trackId: BgmTrackId) {
    this.stopBgmLoop();
    this.currentTrack = trackId;
    this.bgmWantOn = true;
    this.bgmPlaying = true;
    this.stepCount = 0;

    // 4 rich multi-layer Y2K Hong Kong musical loops
    const configs: Record<
      BgmTrackId,
      {
        stepMs: number;
        chords: number[][];
        melody: (number | null)[];
        bass: number[];
        leadType: OscillatorType;
        hasBeat: boolean;
      }
    > = {
      // 1. 維港霓虹夜 — Classic Y2K Cantopop City-Pop Ballad (C - G/B - Am7 - Em7 - Fmaj7 - C/E - Dm7 - G7)
      harbour: {
        stepMs: 420,
        chords: [
          [261.63, 329.63, 392.0, 493.88],
          [246.94, 293.66, 392.0, 493.88],
          [220.0, 261.63, 329.63, 392.0],
          [196.0, 246.94, 329.63, 392.0],
          [174.61, 220.0, 261.63, 329.63],
          [164.81, 261.63, 329.63, 392.0],
          [146.83, 220.0, 261.63, 349.23],
          [196.0, 246.94, 293.66, 349.23],
        ],
        melody: [
          523.25, 659.25, 783.99, 659.25, 587.33, 659.25, 783.99, null,
          880.0, 783.99, 659.25, 523.25, 587.33, 659.25, 523.25, null,
          698.46, 659.25, 587.33, 523.25, 659.25, 587.33, 523.25, 440.0,
          587.33, 659.25, 783.99, 880.0, 783.99, null, 659.25, null,
        ],
        bass: [130.81, 123.47, 110.0, 98.0, 87.31, 82.41, 73.42, 98.0],
        leadType: 'triangle',
        hasBeat: true,
      },
      // 2. 中環錄音室 — Late-Night Chill Jazz-R&B
      studio: {
        stepMs: 460,
        chords: [
          [220.0, 261.63, 329.63, 392.0],
          [196.0, 246.94, 293.66, 369.99],
          [174.61, 220.0, 261.63, 329.63],
          [164.81, 207.65, 246.94, 329.63],
        ],
        melody: [
          659.25, null, 587.33, 523.25, 493.88, null, 440.0, 493.88,
          523.25, 587.33, 659.25, null, 587.33, 523.25, 440.0, null,
        ],
        bass: [110.0, 98.0, 87.31, 82.41],
        leadType: 'sine',
        hasBeat: true,
      },
      // 3. 紅館狂熱VIVA — Upbeat Y2K Electro-Pop / Concert Anthem
      coliseum: {
        stepMs: 250,
        chords: [
          [220.0, 261.63, 329.63],
          [174.61, 220.0, 261.63],
          [261.63, 329.63, 392.0],
          [196.0, 246.94, 293.66],
        ],
        melody: [
          440.0, 523.25, 659.25, 880.0, 783.99, 659.25, 523.25, 659.25,
          698.46, 659.25, 523.25, 440.0, 587.33, 659.25, 783.99, 659.25,
        ],
        bass: [110.0, 87.31, 130.81, 98.0],
        leadType: 'sawtooth',
        hasBeat: true,
      },
      // 4. 星夢頒獎夜 — Grand Gala Strings & Piano
      gala: {
        stepMs: 500,
        chords: [
          [261.63, 329.63, 392.0, 523.25],
          [293.66, 369.99, 440.0, 587.33],
          [246.94, 329.63, 392.0, 493.88],
          [261.63, 329.63, 392.0, 523.25],
        ],
        melody: [
          523.25, 587.33, 659.25, 783.99, 880.0, 783.99, 659.25, 587.33,
          659.25, 783.99, 987.77, 1046.5, 987.77, 783.99, 659.25, null,
        ],
        bass: [130.81, 146.83, 123.47, 130.81],
        leadType: 'triangle',
        hasBeat: false,
      },
    };

    const cfg = configs[trackId];

    const tick = () => {
      if (!this.enabled || !this.bgmPlaying) return;
      const s = this.stepCount;
      const barIdx = Math.floor(s / 4);

      // Play lush chord pad on every 4th step
      if (s % 4 === 0) {
        const chord = cfg.chords[barIdx % cfg.chords.length];
        chord.forEach((f, idx) => {
          this.playTone(f, (cfg.stepMs * 4.2) / 1000, 'sine', 0.015, idx * 0.03);
        });
        const bassFreq = cfg.bass[barIdx % cfg.bass.length];
        this.playTone(bassFreq, (cfg.stepMs * 3.6) / 1000, 'triangle', 0.028);
      }

      // Play melody note
      const melNote = cfg.melody[s % cfg.melody.length];
      if (melNote) {
        this.playTone(
          melNote,
          (cfg.stepMs * 1.15) / 1000,
          cfg.leadType,
          cfg.leadType === 'sawtooth' ? 0.016 : 0.024
        );
      }

      // Soft rhythm beat
      if (cfg.hasBeat) {
        if (s % 4 === 0) this.playSoftPerc(true, 0.032);
        else if (s % 2 === 1) this.playSoftPerc(false, 0.02);
      }

      this.stepCount++;
    };

    tick();
    this.stepTimer = window.setInterval(tick, cfg.stepMs);
  }

  private stopBgmLoop() {
    if (this.stepTimer !== null) {
      window.clearInterval(this.stepTimer);
      this.stepTimer = null;
    }
    this.bgmPlaying = false;
  }

  toggleBgm(): boolean {
    if (this.bgmPlaying) {
      this.bgmWantOn = false;
      this.stopBgmLoop();
      return false;
    }
    this.startTrack(this.currentTrack);
    return true;
  }

  nextTrack(): BgmTrackInfo {
    const idx = BGM_TRACKS.findIndex((t) => t.id === this.currentTrack);
    const next = BGM_TRACKS[(idx + 1) % BGM_TRACKS.length];
    this.startTrack(next.id);
    return next;
  }

  playClick() {
    this.playTone(660, 0.06, 'triangle', 0.045);
  }

  playTypeBlip() {
    this.playTone(540 + Math.random() * 90, 0.03, 'sine', 0.018);
  }

  playConfirm() {
    this.playTone(523.25, 0.09, 'sine', 0.055, 0);
    this.playTone(783.99, 0.14, 'sine', 0.055, 0.06);
  }

  playPerfectHit() {
    this.playTone(880, 0.09, 'triangle', 0.065, 0);
    this.playTone(1318.5, 0.14, 'sine', 0.06, 0.05);
  }

  playSuccess() {
    this.playTone(523.25, 0.12, 'triangle', 0.06, 0);
    this.playTone(659.25, 0.12, 'triangle', 0.06, 0.09);
    this.playTone(783.99, 0.14, 'triangle', 0.06, 0.18);
    this.playTone(1046.5, 0.28, 'sine', 0.07, 0.27);
  }

  playWarning() {
    this.playTone(310, 0.14, 'sawtooth', 0.04, 0);
    this.playTone(245, 0.2, 'sawtooth', 0.04, 0.12);
  }

  playAwardFanfare() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5];
    const times = [0, 0.12, 0.24, 0.36, 0.56, 0.7];
    notes.forEach((n, i) => this.playTone(n, 0.28, 'triangle', 0.07, times[i]));
  }
}

export const sound = new SoundEngine();
