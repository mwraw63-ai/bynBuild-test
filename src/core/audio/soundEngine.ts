import { AppSettings } from '../../shared/models/types';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private settings: Pick<AppSettings, 'soundEnabled' | 'soundVolume' | 'vibrationEnabled'> = {
    soundEnabled: true,
    soundVolume: 0.65,
    vibrationEnabled: true,
  };

  public updateSettings(
    settings: Pick<AppSettings, 'soundEnabled' | 'soundVolume' | 'vibrationEnabled'>
  ) {
    this.settings = settings;
  }

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined' || !this.settings.soundEnabled) return null;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  public vibrate(pattern: number | number[]) {
    if (!this.settings.vibrationEnabled || typeof navigator === 'undefined') return;
    try {
      if ('vibrate' in navigator) {
        navigator.vibrate(pattern);
      }
    } catch {
      // Ignore unsupported vibration environments
    }
  }

  private playTone(
    freq: number,
    durationSec: number,
    type: OscillatorType = 'sine',
    gainPeak = 0.14,
    delaySec = 0,
    slideToFreq?: number
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    const vol = Math.max(0, Math.min(1, this.settings.soundVolume));
    if (vol <= 0.01) return;

    try {
      const now = ctx.currentTime + delaySec;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideToFreq) {
        osc.frequency.exponentialRampToValueAtTime(slideToFreq, now + durationSec);
      }

      const scaledGain = gainPeak * vol;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(scaledGain, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + durationSec + 0.02);
    } catch {
      // Ignore autoplay restrictions before user gesture
    }
  }

  public playClick() {
    this.playTone(540, 0.06, 'sine', 0.06, 0, 420);
  }

  public playWhoosh() {
    this.playTone(220, 0.24, 'triangle', 0.07, 0, 440);
  }

  public playSoftImpact() {
    this.playTone(130, 0.22, 'sine', 0.12, 0, 62);
  }

  public playLogoReveal() {
    // Soft luminous harmonic chord
    this.playTone(392.0, 0.6, 'sine', 0.08, 0);
    this.playTone(493.88, 0.65, 'sine', 0.07, 0.08);
    this.playTone(587.33, 0.8, 'triangle', 0.06, 0.16);
  }

  public playAmbientIntro() {
    this.playTone(196.0, 1.4, 'sine', 0.05, 0);
    this.playTone(293.66, 1.4, 'sine', 0.04, 0.15);
  }

  public playSuccess() {
    this.vibrate(25);
    this.playTone(523.25, 0.14, 'sine', 0.11, 0);
    this.playTone(659.25, 0.22, 'triangle', 0.11, 0.09);
  }

  public playError() {
    this.vibrate([35, 30, 35]);
    this.playTone(240, 0.16, 'triangle', 0.09, 0, 180);
    this.playTone(180, 0.2, 'sine', 0.08, 0.1, 145);
  }

  public playAchievement() {
    this.vibrate([30, 40, 50]);
    this.playTone(523.25, 0.16, 'triangle', 0.1, 0);
    this.playTone(659.25, 0.16, 'triangle', 0.1, 0.1);
    this.playTone(783.99, 0.18, 'triangle', 0.1, 0.2);
    this.playTone(1046.5, 0.42, 'sine', 0.12, 0.3);
  }
}

export const soundEngine = new SoundEngine();
