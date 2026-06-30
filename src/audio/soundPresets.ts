import { SoundEvent } from "./types";

export function playPreset(ctx: AudioContext, event: SoundEvent, destination: AudioNode): void {
  const now = ctx.currentTime;

  switch (event) {
    case "trace": {
      // Gentle trace tick (sine pluck at 220Hz, short duration)
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(220, now);

      gainNode.gain.setValueAtTime(0.04, now);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.04);

      osc.connect(gainNode);
      gainNode.connect(destination);

      osc.start(now);
      osc.stop(now + 0.05);

      // Node cleanup
      setTimeout(() => {
        osc.disconnect();
        gainNode.disconnect();
      }, 100);
      break;
    }

    case "complete": {
      // Two-tone soft resolve chord (330Hz and 440Hz)
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gainNode = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc1.type = "triangle";
      osc2.type = "triangle";

      osc1.frequency.setValueAtTime(330, now);
      osc2.frequency.setValueAtTime(440, now + 0.02);

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(800, now);

      gainNode.gain.setValueAtTime(0.06, now);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.16);
      osc2.stop(now + 0.16);

      setTimeout(() => {
        osc1.disconnect();
        osc2.disconnect();
        filter.disconnect();
        gainNode.disconnect();
      }, 250);
      break;
    }

    case "undo": {
      // Slurred descending pitch sweep from 261Hz to 196Hz
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(261, now);
      osc.frequency.linearRampToValueAtTime(196, now + 0.12);

      gainNode.gain.setValueAtTime(0.05, now);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);

      osc.connect(gainNode);
      gainNode.connect(destination);

      osc.start(now);
      osc.stop(now + 0.13);

      setTimeout(() => {
        osc.disconnect();
        gainNode.disconnect();
      }, 200);
      break;
    }

    case "restart": {
      // Descending two-tone reset sweep (220Hz then 165Hz)
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.setValueAtTime(165, now + 0.06);

      gainNode.gain.setValueAtTime(0.05, now);
      gainNode.gain.setValueAtTime(0.05, now + 0.06);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);

      osc.connect(gainNode);
      gainNode.connect(destination);

      osc.start(now);
      osc.stop(now + 0.16);

      setTimeout(() => {
        osc.disconnect();
        gainNode.disconnect();
      }, 250);
      break;
    }

    case "hint": {
      // Soft single pluck tone (523Hz with lowpass filter)
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = "sine";
      osc.frequency.setValueAtTime(523, now);

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(1000, now);

      gainNode.gain.setValueAtTime(0.05, now);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);

      osc.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(destination);

      osc.start(now);
      osc.stop(now + 0.1);

      setTimeout(() => {
        osc.disconnect();
        filter.disconnect();
        gainNode.disconnect();
      }, 200);
      break;
    }

    case "win": {
      // Ascending premium arpeggio: 261Hz, 329Hz, 392Hz (spaced by 80ms)
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const osc3 = ctx.createOscillator();
      const gainNode = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc1.type = "triangle";
      osc2.type = "triangle";
      osc3.type = "triangle";

      osc1.frequency.setValueAtTime(261, now);
      osc2.frequency.setValueAtTime(329, now + 0.08);
      osc3.frequency.setValueAtTime(392, now + 0.16);

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(900, now);

      gainNode.gain.setValueAtTime(0.06, now);
      gainNode.gain.linearRampToValueAtTime(0.06, now + 0.16);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);

      osc1.connect(filter);
      osc2.connect(filter);
      osc3.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(destination);

      osc1.start(now);
      osc2.start(now + 0.08);
      osc3.start(now + 0.16);

      osc1.stop(now + 0.3);
      osc2.stop(now + 0.3);
      osc3.stop(now + 0.3);

      setTimeout(() => {
        osc1.disconnect();
        osc2.disconnect();
        osc3.disconnect();
        filter.disconnect();
        gainNode.disconnect();
      }, 500);
      break;
    }

    case "next-level": {
      // Minimal start ascending interval: 220Hz to 293Hz (A3 to D4)
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.linearRampToValueAtTime(293, now + 0.1);

      gainNode.gain.setValueAtTime(0.04, now);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);

      osc.connect(gainNode);
      gainNode.connect(destination);

      osc.start(now);
      osc.stop(now + 0.13);

      setTimeout(() => {
        osc.disconnect();
        gainNode.disconnect();
      }, 200);
      break;
    }
  }
}
