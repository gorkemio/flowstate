import { useEffect } from "react";
import { audioEngine } from "../audio/audioEngine";
import { SoundEvent } from "../audio/types";

export function useGameAudio(soundEnabled: boolean) {
  // Sync preferences state with the singleton engine
  useEffect(() => {
    audioEngine.setMuted(!soundEnabled);
  }, [soundEnabled]);

  const playSound = (event: SoundEvent) => {
    audioEngine.play(event);
  };

  return {
    playSound,
  };
}
