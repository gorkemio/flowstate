import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import Header from "../components/Header/Header";
import LevelMeta from "../components/LevelMeta/LevelMeta";
import HelpModal from "../components/HelpModal/HelpModal";
import CompletionModal from "../components/CompletionModal/CompletionModal";

describe("Component Layout & Accessibility Tests", () => {
  it("renders Header correctly with branding elements", () => {
    const toggleThemeMock = vi.fn();
    const openHelpMock = vi.fn();
    const openPickerMock = vi.fn();

    render(
      <Header
        theme="dark"
        toggleTheme={toggleThemeMock}
        soundEnabled={false}
        toggleSound={vi.fn()}
        onOpenHelp={openHelpMock}
        onOpenPicker={openPickerMock}
      />
    );

    expect(screen.getByText("Flow State")).toBeInTheDocument();
    expect(screen.getByText("CONNECT • BREATHE • COMPLETE")).toBeInTheDocument();

    const helpBtn = screen.getByRole("button", { name: "How to play" });
    expect(helpBtn).toBeInTheDocument();

    fireEvent.click(helpBtn);
    expect(openHelpMock).toHaveBeenCalledTimes(1);
  });

  it("renders LevelMeta statistics correctly", () => {
    render(
      <LevelMeta
        levelIndex={3}
        levelTitle="Corner Pocket"
        packName="Settle In"
        moves={12}
        bestMoves={8}
        completedCount={2}
        totalCount={18}
      />
    );

    expect(screen.getByText("Settle In")).toBeInTheDocument();
    expect(screen.getByText("Level 03 • Corner Pocket")).toBeInTheDocument();
    expect(screen.getByText("12")).toBeInTheDocument(); // moves
    expect(screen.getByText("8")).toBeInTheDocument(); // bestMoves
    expect(screen.getByText("Completed")).toBeInTheDocument();
    expect(screen.getByText("2/18")).toBeInTheDocument();
  });

  it("renders HelpModal dialog correctly", () => {
    const closeMock = vi.fn();
    render(<HelpModal onClose={closeMock} />);

    expect(screen.getByText("How to Play")).toBeInTheDocument();
    expect(screen.getByText("Objective")).toBeInTheDocument();

    const gotItBtn = screen.getByRole("button", { name: "Close tutorial dialog" });
    fireEvent.click(gotItBtn);
    expect(closeMock).toHaveBeenCalledTimes(1);
  });

  it("renders CompletionModal win stats and controls", () => {
    const nextMock = vi.fn();
    const replayMock = vi.fn();
    const closeMock = vi.fn();
    const pickerMock = vi.fn();

    render(
      <CompletionModal
        moves={6}
        bestMoves={5}
        isLastLevel={false}
        onNextLevel={nextMock}
        onReplay={replayMock}
        onClose={closeMock}
        onOpenPicker={pickerMock}
      />
    );

    expect(screen.getByText("Flow Complete")).toBeInTheDocument();
    expect(screen.getByText("6")).toBeInTheDocument(); // moves
    expect(screen.getByText("5")).toBeInTheDocument(); // best

    const nextBtn = screen.getByRole("button", { name: "Play Next Level" });
    fireEvent.click(nextBtn);
    expect(nextMock).toHaveBeenCalledTimes(1);
  });
});
