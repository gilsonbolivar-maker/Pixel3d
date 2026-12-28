/**
 * Procedural Web Audio API Sound Engine for PixelNexo 3D Studio.
 * Zero external audio assets (zero 404s).
 * Includes:
 * - Soft futuristic studio ambient hum (layered warm sub + filtered harmonic pad)
 * - Gentle tactile click when opening/closing workshop drawers
 * - Satisfying harmonic drop/snap chime when attaching pieces to the 3D phone
 * - Soft reverse pop when returning a piece to its drawer
 * - Subtle airy glide when flying between 3D stations
 */

class StudioSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private ambientNodes: AudioNode[] = [];
  private ambientRunning = false;
  private muted = false;

  public isMuted(): boolean {
    return this.muted;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      try {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.muted ? 0 : 0.75;
        this.masterGain.connect(this.ctx.destination);
      } catch {
        return null;
      }
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlockAndStartAmbient(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    this.startAmbientHum();
  }

  private startAmbientHum(): void {
    if (this.ambientRunning || !this.ctx || !this.masterGain) return;
    const ctx = this.ctx;

    const ambientGain = ctx.createGain();
    ambientGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    ambientGain.gain.exponentialRampToValueAtTime(0.055, ctx.currentTime + 1.8);

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.setValueAtTime(220, ctx.currentTime);
    lowpass.Q.setValueAtTime(1.4, ctx.currentTime);

    // Warm base drone (A1 = 55Hz)
    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(55, ctx.currentTime);

    // Gentle fifth harmonic (E2 = 82.41Hz)
    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(82.41, ctx.currentTime);
    const osc2Gain = ctx.createGain();
    osc2Gain.gain.value = 0.28;

    // Ethereal soft upper shimmer (B2 = 123.47Hz)
    const osc3 = ctx.createOscillator();
    osc3.type = 'sine';
    osc3.frequency.setValueAtTime(123.47, ctx.currentTime);
    const osc3Gain = ctx.createGain();
    osc3Gain.gain.value = 0.12;

    // Slow breathing LFO modulating filter cutoff
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(0.14, ctx.currentTime);
    const lfoGain = ctx.createGain();
    lfoGain.gain.setValueAtTime(48, ctx.currentTime);

    lfo.connect(lfoGain);
    lfoGain.connect(lowpass.frequency);

    osc1.connect(lowpass);
    osc2.connect(osc2Gain);
    osc2Gain.connect(lowpass);
    osc3.connect(osc3Gain);
    osc3Gain.connect(lowpass);

    lowpass.connect(ambientGain);
    ambientGain.connect(this.masterGain);

    osc1.start();
    osc2.start();
    osc3.start();
    lfo.start();

    this.ambientGain = ambientGain;
    this.ambientNodes = [osc1, osc2, osc3, lfo, osc2Gain, osc3Gain, lfoGain, lowpass, ambientGain];
    this.ambientRunning = true;
  }

  public setMuted(nextMuted: boolean): void {
    this.muted = nextMuted;
    if (!this.ctx || !this.masterGain) {
      if (!nextMuted) {
        this.unlockAndStartAmbient();
      }
      return;
    }

    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(nextMuted ? 0 : 0.75, now, 0.06);

    if (!nextMuted) {
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume().catch(() => {});
      }
      this.startAmbientHum();
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  public playDrawerClick(opening = true): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    this.startAmbientHum();

    const now = ctx.currentTime;

    // Subtle mechanical slide impulse + crisp wooden/metallic click
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(opening ? 320 : 250, now);
    osc.frequency.exponentialRampToValueAtTime(opening ? 520 : 170, now + 0.065);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(opening ? 900 : 620, now);
    filter.Q.setValueAtTime(2.2, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.1);
  }

  public playPieceDrop(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    this.startAmbientHum();

    const now = ctx.currentTime;

    // 1. Tactile magnetic snap click
    const snapOsc = ctx.createOscillator();
    const snapGain = ctx.createGain();
    snapOsc.type = 'sine';
    snapOsc.frequency.setValueAtTime(210, now);
    snapOsc.frequency.exponentialRampToValueAtTime(75, now + 0.055);
    snapGain.gain.setValueAtTime(0.16, now);
    snapGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);
    snapOsc.connect(snapGain);
    snapGain.connect(this.masterGain);
    snapOsc.start(now);
    snapOsc.stop(now + 0.075);

    // 2. Warm futuristic rising dyad (D5 -> A5)
    const freqs = [587.33, 880];
    freqs.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const startAt = now + i * 0.045;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startAt);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.015, startAt + 0.18);

      gain.gain.setValueAtTime(0.0001, startAt);
      gain.gain.linearRampToValueAtTime(i === 0 ? 0.12 : 0.09, startAt + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, startAt + 0.28);

      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(startAt);
      osc.stop(startAt + 0.3);
    });
  }

  public playPieceRemove(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    this.startAmbientHum();

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(480, now);
    osc.frequency.exponentialRampToValueAtTime(230, now + 0.12);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.09, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  public playStyleSwitch(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    this.startAmbientHum();

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(660, now + 0.08);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.08, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  public playStationGlide(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    this.startAmbientHum();

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.25);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(420, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.055, now + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.32);
  }

  public dispose(): void {
    this.ambientNodes.forEach((node) => {
      try {
        if ('stop' in node && typeof (node as OscillatorNode).stop === 'function') {
          (node as OscillatorNode).stop();
        }
        node.disconnect();
      } catch {
        // Ignore already stopped nodes
      }
    });
    this.ambientNodes = [];
    this.ambientGain = null;
    this.ambientRunning = false;
    if (this.ctx) {
      void this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}

export const soundEngine = new StudioSoundEngine();
