import { useState, useEffect } from "react";
import styles from "./App.module.css";
import Header from "../components/Header/Header";
import LevelMeta from "../components/LevelMeta/LevelMeta";
import Board from "../components/Board/Board";
import Controls from "../components/Controls/Controls";
import LevelPicker from "../components/LevelPicker/LevelPicker";
import CompletionModal from "../components/CompletionModal/CompletionModal";
import HelpModal from "../components/HelpModal/HelpModal";
import { useFlowGame } from "../hooks/useFlowGame";
import { LEVELS } from "../game/levels";
import { loadProgress } from "../game/storage";

export function App() {
  const {
    state,
    currentLevel,
    hintCell,
    theme,
    toggleTheme,
    soundEnabled,
    toggleSound,
    selectLevel,
    startDrawing,
    extendDrawing,
    commitDrawing,
    undo,
    showRestartDialog,
    hideRestartDialog,
    restartLevel,
    getHint,
  } = useFlowGame();

  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [swRegistration, setSwRegistration] = useState<ServiceWorkerRegistration | null>(null);

  useEffect(() => {
    const handleUpdate = (e: Event) => {
      const customEvent = e as CustomEvent<ServiceWorkerRegistration>;
      setSwRegistration(customEvent.detail);
    };

    window.addEventListener("sw-update", handleUpdate);
    return () => {
      window.removeEventListener("sw-update", handleUpdate);
    };
  }, []);

  const store = loadProgress();
  const completedCount = Object.keys(store.completedLevels).length;
  const bestMoves = store.completedLevels[currentLevel.id]?.bestMoves;

  const currentLevelIndex = LEVELS.findIndex((l) => l.id === currentLevel.id);
  const isLastLevel = currentLevelIndex === LEVELS.length - 1;

  const handleNextLevel = () => {
    if (!isLastLevel) {
      const nextLvl = LEVELS[currentLevelIndex + 1];
      selectLevel(nextLvl.id);
    }
  };

  const handleRestart = () => {
    hideRestartDialog();
    restartLevel();
  };

  const handleReplay = () => {
    restartLevel();
  };

  return (
    <div className={styles.app} data-theme={theme}>
      {/* 1. Header Segment */}
      <Header
        theme={theme}
        toggleTheme={toggleTheme}
        soundEnabled={soundEnabled}
        toggleSound={toggleSound}
        onOpenHelp={() => setIsHelpOpen(true)}
        onOpenPicker={() => setIsPickerOpen(true)}
      />

      {/* 2. Level Meta Progress */}
      <LevelMeta
        levelIndex={currentLevel.index}
        levelTitle={currentLevel.title}
        packName={currentLevel.packName}
        moves={state.moveCount}
        bestMoves={bestMoves}
        completedCount={completedCount}
        totalCount={LEVELS.length}
      />

      {/* 3. Main Gameplay Board */}
      <main className={styles.mainContent}>
        <Board
          level={currentLevel}
          paths={state.paths}
          completedPaths={state.completedPaths}
          isCompleted={state.isCompleted}
          hintCell={hintCell}
          startDrawing={startDrawing}
          extendDrawing={extendDrawing}
          commitDrawing={commitDrawing}
          undo={undo}
        />
      </main>

      {/* 4. Action Controllers */}
      <Controls
        canUndo={state.history.length > 0}
        onUndo={undo}
        onRestart={showRestartDialog}
        onHint={getHint}
        onOpenPicker={() => setIsPickerOpen(true)}
        moveCount={Object.keys(state.paths).length}
      />

      {/* 5. Footer */}
      <footer className={styles.footer}>
        <span className={styles.footerText}>Built for focus • v1.0.0</span>
      </footer>

      {/* MODAL WINDOWS */}

      {/* Level Selector Picker */}
      {isPickerOpen && (
        <LevelPicker
          activeLevelId={currentLevel.id}
          completedLevels={store.completedLevels}
          onSelectLevel={selectLevel}
          onClose={() => setIsPickerOpen(false)}
        />
      )}

      {/* Help Instructions Menu */}
      {isHelpOpen && <HelpModal onClose={() => setIsHelpOpen(false)} />}

      {/* Success Complete Modal */}
      {state.isCompleted && (
        <CompletionModal
          moves={state.moveCount}
          bestMoves={bestMoves}
          isLastLevel={isLastLevel}
          onNextLevel={handleNextLevel}
          onReplay={handleReplay}
          onClose={() => {}}
          onOpenPicker={() => setIsPickerOpen(true)}
        />
      )}

      {/* Restart Level Confirmation Dialog */}
      {state.isRestartDialogActive && (
        <div className="modal-overlay" onClick={hideRestartDialog}>
          <div
            className={`${styles.confirmModal} modal-content`}
            onClick={(e) => e.stopPropagation()}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirm-title"
          >
            <h3 id="confirm-title" className={styles.confirmTitle}>
              Restart Level?
            </h3>
            <p className={styles.confirmText}>
              All progress on this active grid will be cleared. Complete connections will be lost.
            </p>
            <div className={styles.confirmActions}>
              <button
                onClick={hideRestartDialog}
                className={styles.cancelBtn}
                aria-label="Keep playing and keep progress"
              >
                Keep Playing
              </button>
              <button
                onClick={handleRestart}
                className={styles.confirmBtn}
                aria-label="Confirm clear all progress and reset grid"
              >
                Restart Level
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PWA Update Toast Alert */}
      {swRegistration && (
        <div className={styles.updateToast} role="status" aria-live="polite">
          <span className={styles.updateText}>New version ready</span>
          <div className={styles.updateActions}>
            <button
              onClick={() => {
                if (swRegistration.waiting) {
                  navigator.serviceWorker.addEventListener("controllerchange", () => {
                    window.location.reload();
                  });
                  swRegistration.waiting.postMessage({ type: "SKIP_WAITING" });
                } else {
                  window.location.reload();
                }
              }}
              className={styles.updateBtnReload}
            >
              Reload
            </button>
            <button
              onClick={() => setSwRegistration(null)}
              className={styles.updateBtnLater}
            >
              Later
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
export default App;
