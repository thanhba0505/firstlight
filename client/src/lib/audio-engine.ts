import type { SoundscapeId } from './types';

interface WebkitAudioWindow extends Window {
  webkitAudioContext?: typeof AudioContext;
}

export class FocusAudioEngine {
  private ctx: AudioContext | null = null;
  private source: AudioBufferSourceNode | null = null;
  private gain: GainNode | null = null;

  start(kind: SoundscapeId, volumePct: number): boolean {
    this.stop();
    if (!kind || typeof window === 'undefined') return false;

    const AudioCtx = window.AudioContext ?? (window as WebkitAudioWindow).webkitAudioContext;
    if (!AudioCtx) return false;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    const sampleRate = this.ctx.sampleRate;
    const buffer = this.ctx.createBuffer(1, sampleRate * 3, sampleRate);
    const channelData = buffer.getChannelData(0);

    let last = 0;
    for (let i = 0; i < channelData.length; i++) {
      const white = Math.random() * 2 - 1;
      if (kind === 'brown') {
        last = (last + 0.02 * white) / 1.02;
        channelData[i] = last * 3.1;
      } else if (kind === 'wind') {
        last = (last + 0.05 * white) / 1.05;
        channelData[i] = last * 1.8 * (0.7 + 0.3 * Math.sin(i / (sampleRate * 0.45)));
      } else {
        last = (last + 0.14 * white) / 1.14;
        channelData[i] = last * 1.1;
      }
    }

    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = kind === 'rain' ? 'bandpass' : 'lowpass';
    filter.frequency.value = kind === 'rain' ? 1100 : kind === 'wind' ? 420 : 280;

    const gain = this.ctx.createGain();
    gain.gain.value = (volumePct / 100) * 0.32;

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    src.start();

    this.source = src;
    this.gain = gain;
    return true;
  }

  setVolume(volumePct: number): void {
    if (this.gain) {
      this.gain.gain.value = (volumePct / 100) * 0.32;
    }
  }

  stop(): void {
    if (this.source) {
      try {
        this.source.stop();
      } catch {
        // Already stopped
      }
      this.source.disconnect();
      this.source = null;
    }
  }

  dispose(): void {
    this.stop();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }
}
