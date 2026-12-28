import type { SoundTheme } from '../types';

/**
 * Custom synthesized Ethiopian pentatonic-inspired sound effects using Web Audio API.
 * Supports two warm themes:
 * - 'krar': Bright Tizita-major pentatonic plucked strings.
 * - 'coffee': Gentle Buna-ceremony warm ceramic/wood tones with softer attack and lower octaves.
 */

class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;
  private volume = 0.7;
  private theme: SoundTheme = 'krar';

  private ensureContext(): AudioContext | null {
    if (!this.enabled) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {
        // Ignore autoplay restrictions before user gesture
      });
    }
    return this.ctx;
  }

  public configure(enabled: boolean, volume: number, theme?: SoundTheme): void {
    this.enabled = enabled;
    this.volume = Math.max(0, Math.min(1, volume));
    if (theme) this.theme = theme;
  }

  private playTone(
    freq: number,
    duration: number,
    startOffset = 0,
    type: OscillatorType = 'triangle',
    gainScale = 0.25,
    endFreq?: number
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const isCoffee = this.theme === 'coffee';
    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    // Warm coffee-ceremony profile shifts pitch softer, uses pure sine, slower attack & gentler tail
    const targetFreq = isCoffee ? freq * 0.75 : freq;
    osc.type = isCoffee ? 'sine' : type;
    osc.frequency.setValueAtTime(targetFreq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(
        isCoffee ? endFreq * 0.75 : endFreq,
        now + duration
      );
    }

    const peak = Math.max(0.001, gainScale * this.volume * (isCoffee ? 0.85 : 1));
    const attack = isCoffee ? 0.028 : 0.012;
    const tail = isCoffee ? duration * 1.28 : duration;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peak, now + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + tail);

    if (isCoffee) {
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1400, now);
      osc.connect(filter);
      filter.connect(gain);
    } else {
      osc.connect(gain);
    }
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + tail + 0.03);
  }

  public tap(): void {
    if (this.theme === 'coffee') {
      // Soft clay-cup porcelain tap
      this.playTone(480, 0.08, 0, 'sine', 0.13, 420);
      return;
    }
    this.playTone(523.25, 0.065, 0, 'sine', 0.14, 600);
  }

  public placeTile(): void {
    if (this.theme === 'coffee') {
      // Gentle warm wooden spoon & ceramic settle
      this.playTone(329.63, 0.14, 0, 'sine', 0.2, 293.66);
      this.playTone(659.25, 0.09, 0.015, 'sine', 0.05);
      return;
    }
    this.playTone(392.0, 0.12, 0, 'triangle', 0.22, 330);
    this.playTone(784.0, 0.08, 0.01, 'sine', 0.08);
  }

  public removeTile(): void {
    this.playTone(329.63, 0.09, 0, 'sine', 0.14, 240);
  }

  public equationSolved(): void {
    if (this.theme === 'coffee') {
      // Cozy soft major-sixth chime
      this.playTone(523.25, 0.28, 0, 'sine', 0.18);
      this.playTone(659.25, 0.34, 0.09, 'sine', 0.18);
      this.playTone(783.99, 0.42, 0.18, 'sine', 0.16);
      return;
    }
    this.playTone(659.25, 0.22, 0, 'triangle', 0.2);
    this.playTone(783.99, 0.26, 0.07, 'triangle', 0.22);
    this.playTone(1046.5, 0.34, 0.14, 'sine', 0.18);
  }

  public equationError(): void {
    this.playTone(196.0, 0.16, 0, 'triangle', 0.18, 165);
    this.playTone(185.0, 0.2, 0.09, 'sine', 0.14, 150);
  }

  public hint(): void {
    this.playTone(440.0, 0.2, 0, 'sine', 0.16);
    this.playTone(523.25, 0.22, 0.055, 'sine', 0.16);
    this.playTone(659.25, 0.26, 0.11, 'sine', 0.18);
    this.playTone(880.0, 0.35, 0.165, 'triangle', 0.15);
  }

  public crossmathVictory(): void {
    const notes = [523.25, 659.25, 783.99, 880.0, 1046.5];
    notes.forEach((n, i) => {
      this.playTone(n, 0.38, i * (this.theme === 'coffee' ? 0.11 : 0.09), 'triangle', 0.2);
      this.playTone(n * 2, 0.28, i * 0.09 + 0.02, 'sine', 0.06);
    });
  }

  public confettiFanfare(): void {
    const notes = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1318.5];
    const step = this.theme === 'coffee' ? 0.09 : 0.065;
    notes.forEach((n, i) => {
      const t = i * step;
      this.playTone(n, 0.44, t, 'triangle', 0.19);
      this.playTone(n * 2, 0.3, t + 0.015, 'sine', 0.055);
    });
    const shimmer = [523.25, 659.25, 783.99, 1046.5];
    shimmer.forEach((n) => {
      this.playTone(n, 0.72, step * notes.length + 0.04, 'sine', 0.09);
    });
  }
}

export const soundEngine = new SoundEngine();

export function triggerHaptic(pattern: number | number[], enabled = true): void {
  if (!enabled || typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') {
    return;
  }
  try {
    navigator.vibrate(pattern);
  } catch {
    // Ignore unsupported platforms
  }
}
