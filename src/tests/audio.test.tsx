import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { loadProgress, savePreferences } from "../game/storage";
import Header from "../components/Header/Header";

describe("Audio Preferences and UI Toggle Tests", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it("initializes loadProgress with soundEnabled as false by default", () => {
    const store = loadProgress();
    expect(store.preferences.soundEnabled).toBe(false);
  });

  it("saves and restores soundEnabled preference correctly in localStorage", () => {
    savePreferences({
      theme: "dark",
      reducedMotion: false,
      soundEnabled: true,
    });

    const store = loadProgress();
    expect(store.preferences.soundEnabled).toBe(true);
  });

  it("renders sound toggle button with correct aria-labels based on state", () => {
    const toggleSoundMock = vi.fn();
    const toggleThemeMock = vi.fn();
    const openHelpMock = vi.fn();
    const openPickerMock = vi.fn();

    // Test muted state
    const { rerender } = render(
      <Header
        theme="dark"
        toggleTheme={toggleThemeMock}
        soundEnabled={false}
        toggleSound={toggleSoundMock}
        onOpenHelp={openHelpMock}
        onOpenPicker={openPickerMock}
      />
    );

    const soundBtn = screen.getByRole("button", { name: "Enable game sounds" });
    expect(soundBtn).toBeInTheDocument();

    fireEvent.click(soundBtn);
    expect(toggleSoundMock).toHaveBeenCalledTimes(1);

    // Test unmuted state
    rerender(
      <Header
        theme="dark"
        toggleTheme={toggleThemeMock}
        soundEnabled={true}
        toggleSound={toggleSoundMock}
        onOpenHelp={openHelpMock}
        onOpenPicker={openPickerMock}
      />
    );

    const activeSoundBtn = screen.getByRole("button", { name: "Disable game sounds" });
    expect(activeSoundBtn).toBeInTheDocument();
  });
});
