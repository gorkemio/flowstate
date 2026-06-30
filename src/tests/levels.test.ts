import { describe, it, expect } from "vitest";
import { LEVELS } from "../game/levels";
import { validateLevel } from "../game/levelValidator";

describe("Levels Configuration and Solutions Validation", () => {
  it("should validate all 18 levels successfully", () => {
    expect(LEVELS.length).toBe(18);

    for (const level of LEVELS) {
      const err = validateLevel(level);
      expect(err).toBeNull();
    }
  });
});
