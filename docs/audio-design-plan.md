# Audio Design Plan

We will implement a custom, lightweight Web Audio synthesizer engine. No external files (`.mp3`, `.wav`) will be downloaded or hosted, keeping the app completely self-contained.

## Sound Character & Presets
To match the calm, premium aesthetic of *Flow State*, we will synthesize sounds using a combination of simple synthesizers (sine/triangle oscillators) with exponential envelope decay:
- **Calm**: Use softer envelopes (longer attack-decay transitions where appropriate) and lower frequencies.
- **Short**: Quick release times (e.g., 30ms to 200ms) to ensure clarity.
- **Low Volume**: Apply a master volume gain node capped at `0.15` (15%) or lower.
- **Focus-First**: Avoid bright square/sawtooth waveforms. Prefer gentle sine/triangle waves with slight bandpass filtering for a soft, woody, ceramic feel.

## Web Audio Synthesizer Specifications

| Event | Synthesizer Formula / Presets | Duration | Notes |
| --- | --- | --- | --- |
| **Trace Tick (Valid segment)** | Sine wave at 220Hz, decaying exponentially to 0. Master gain capped at 0.05. | ~40ms | Gentle click/tick sound. Debounced to prevent overlap during fast drags. |
| **Pair Completed** | Two-tone chord: 330Hz (E4) and 440Hz (A4) starting slightly offset (+20ms). Soft triangle wave, low pass filtered. | ~140ms | "Soft resolve" tone. |
| **Undo** | Slurred descending pitch sweep from 261Hz (C4) to 196Hz (G3) using linear frequency ramp. | ~120ms | Muted descending sweep. |
| **Reset Level** | Two quick notes: 220Hz then 165Hz (A3 to E3) separated by 60ms. | ~150ms | Descending two-tone sweep on restart confirmation. |
| **Show Hint** | Gentle sine wave pluck at 523Hz (C5) with low pass filter (cutoff 1000Hz). | ~90ms | Mild guide tone. |
| **Level Complete** | Arpeggio chord (three ascending notes): 261Hz (C4), 329Hz (E4), 392Hz (G4) spaced by 80ms. Triangle wave with slow attack. | ~300ms | Premium ambient win motif. |
| **Next Level Start** | Soft ascending interval: 220Hz to 293Hz (A3 to D4). | ~120ms | Minimal start tone. |

## Implementation Structure
We will write three modules under `src/audio`:
1. `src/audio/types.ts`: Defines audio configuration types and preferences interface.
2. `src/audio/soundPresets.ts`: Synthesizer algorithms using Web Audio oscillators, gains, and filters.
3. `src/audio/audioEngine.ts`: AudioContext container. Handles:
   - Lazy-init initialization of AudioContext after user gesture.
   - Volume muting/unmuting.
   - Playing presets on demand.
   - Safety checks to verify Web Audio compatibility.
4. `src/hooks/useGameAudio.ts`: React hook to bind user gestures and interface with state.

## Prevention of Audio Spam
- During rapid dragging on mobile, we will enforce a **cooldown threshold** (e.g. 50ms) for the "Trace Tick" sound. If the user moves cells faster than 50ms, subsequent ticks will be ignored to prevent high-pitched squealing or audio node pile-ups.
- All dynamic gain nodes will be fully disconnected (`node.disconnect()`) and cleaned up immediately after sound decay ends.
- The toggle button will be bound to an accessibility aria-label that updates state and displays state in LocalStorage preferences.
