import { SoundEvent } from "./types";
import { playPreset } from "./soundPresets";

class AudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private isMuted: boolean = true;
  private lastTraceTime: number = 0;
  private TRACE_COOLDOWN = 50; // ms

  /**
   * Initializes the AudioContext under a user gesture.
   */
  public async init(): Promise<void> {
    if (this.isMuted) return; // Do not initialize context if player preferences have sound disabled.

    try {
      if (!this.ctx) {
        // Fallback for older Safari implementations
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        if (!AudioContextClass) return;

        this.ctx = new AudioContextClass();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.setValueAtTime(0.2, this.ctx.currentTime); // Safe global master scale
        this.masterGain.connect(this.ctx.destination);
      }

      if (this.ctx.state === "suspended") {
        await this.ctx.resume();
      }
    } catch (err) {
      console.warn("Failed to initialize or resume Web AudioContext safely:", err);
    }
  }

  /**
   * Play a specific sound event.
   */
  public play(event: SoundEvent): void {
    if (this.isMuted) return;
    if (document.hidden) return; // Silent if tab is backgrounded.

    // Enforce trace event tick cooldown to avoid overlapping screeching sounds
    if (event === "trace") {
      const now = Date.now();
      if (now - this.lastTraceTime < this.TRACE_COOLDOWN) {
        return;
      }
      this.lastTraceTime = now;
    }

    // Lazy initialization check under active game action
    if (!this.ctx || this.ctx.state === "suspended") {
      this.init().then(() => {
        this.executePlay(event);
      });
    } else {
      this.executePlay(event);
    }
  }

  private executePlay(event: SoundEvent): void {
    if (!this.ctx || !this.masterGain) return;
    try {
      playPreset(this.ctx, event, this.masterGain);
    } catch (err) {
      console.warn(`Failed to play sound event preset '${event}' safely:`, err);
    }
  }

  /**
   * Set mute preference state dynamically.
   */
  public setMuted(muted: boolean): void {
    this.isMuted = muted;
    if (!muted) {
      this.init(); // Proactively resume context on unmute gesture
    }
  }

  /**
   * Clean up and close the current AudioContext to release resources.
   */
  public async close(): Promise<void> {
    if (this.ctx) {
      try {
        await this.ctx.close();
      } catch {
        // Silent catch
      }
      this.ctx = null;
      this.masterGain = null;
    }
  }
}

// Singleton audio engine instance
export const audioEngine = new AudioEngine();
export default audioEngine;
