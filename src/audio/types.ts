export type SoundEvent =
  | "trace"
  | "complete"
  | "undo"
  | "restart"
  | "hint"
  | "win"
  | "next-level";

export interface AudioPreferences {
  soundEnabled: boolean;
}
