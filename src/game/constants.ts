import { FlowColorId } from "./types";

export const COLORS: Record<
  FlowColorId,
  { hex: string; hsl: string; rgb: string; glow: string; label: string }
> = {
  coral: {
    hex: "#f25c54",
    hsl: "hsl(3, 84%, 64%)",
    rgb: "242, 92, 84",
    glow: "rgba(242, 92, 84, 0.4)",
    label: "Coral Red",
  },
  amber: {
    hex: "#f4a261",
    hsl: "hsl(27, 87%, 67%)",
    rgb: "244, 162, 97",
    glow: "rgba(244, 162, 97, 0.4)",
    label: "Amber Orange",
  },
  gold: {
    hex: "#e9c46a",
    hsl: "hsl(43, 74%, 66%)",
    rgb: "233, 196, 106",
    glow: "rgba(233, 196, 106, 0.4)",
    label: "Gold Yellow",
  },
  emerald: {
    hex: "#2a9d8f",
    hsl: "hsl(172, 58%, 39%)",
    rgb: "42, 157, 143",
    glow: "rgba(42, 157, 143, 0.4)",
    label: "Emerald Green",
  },
  cyan: {
    hex: "#00b4d8",
    hsl: "hsl(190, 100%, 42%)",
    rgb: "0, 180, 216",
    glow: "rgba(0, 180, 216, 0.4)",
    label: "Cyan Sky",
  },
  blue: {
    hex: "#4361ee",
    hsl: "hsl(230, 84%, 60%)",
    rgb: "67, 97, 238",
    glow: "rgba(67, 97, 238, 0.4)",
    label: "Ocean Blue",
  },
  violet: {
    hex: "#7209b7",
    hsl: "hsl(276, 91%, 38%)",
    rgb: "114, 9, 183",
    glow: "rgba(114, 9, 183, 0.4)",
    label: "Violet Purple",
  },
  rose: {
    hex: "#f72585",
    hsl: "hsl(333, 93%, 55%)",
    rgb: "247, 37, 133",
    glow: "rgba(247, 37, 133, 0.4)",
    label: "Rose Pink",
  },
};

export const MIN_BOARD_SIZE_MOBILE = 280;
export const MAX_BOARD_SIZE_DESKTOP = 500;
export const ANIMATION_DURATION_MS = 180;
