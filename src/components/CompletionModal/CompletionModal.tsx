import { useEffect, useRef } from "react";
import styles from "./CompletionModal.module.css";

interface CompletionModalProps {
  moves: number;
  bestMoves?: number;
  isLastLevel: boolean;
  onNextLevel: () => void;
  onReplay: () => void;
  onClose: () => void;
  onOpenPicker: () => void;
}

export function CompletionModal({
  moves,
  bestMoves,
  isLastLevel,
  onNextLevel,
  onReplay,
  onClose,
  onOpenPicker,
}: CompletionModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);

  // Focus trap
  useEffect(() => {
    const focusableElements = modalRef.current?.querySelectorAll(
      'button, [tabindex="0"]'
    ) as NodeListOf<HTMLElement>;

    if (focusableElements && focusableElements.length > 0) {
      focusableElements[0].focus();
    }

    const handleTab = (e: KeyboardEvent) => {
      if (e.key !== "Tab" || !focusableElements) return;

      const first = focusableElements[0];
      const last = focusableElements[focusableElements.length - 1];

      if (e.shiftKey) {
        if (document.activeElement === first) {
          last.focus();
          e.preventDefault();
        }
      } else {
        if (document.activeElement === last) {
          first.focus();
          e.preventDefault();
        }
      }
    };

    window.addEventListener("keydown", handleTab);
    return () => {
      window.removeEventListener("keydown", handleTab);
    };
  }, []);

  const isNewBest = bestMoves === undefined || moves <= bestMoves;

  return (
    <div className="modal-overlay">
      <div
        className={`${styles.modal} modal-content`}
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        <div className={styles.glowBorder} />

        <div className={styles.content}>
          <div className={styles.iconWrapper}>
            <svg
              width="36"
              height="36"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z" />
              <path d="m9 12 2 2 4-4" />
            </svg>
          </div>

          <h3 id="modal-title" className={styles.title}>
            Flow Complete
          </h3>
          <p className={styles.subtitle}>Breathe in. You found the connection.</p>

          <div className={styles.stats}>
            <div className={styles.statCell}>
              <span className={styles.statLabel}>Moves</span>
              <span className={styles.statVal}>{moves}</span>
            </div>
            <div className={styles.statCell}>
              <span className={styles.statLabel}>Personal Best</span>
              <span className={styles.statVal}>
                {isNewBest ? `${moves} (New!)` : bestMoves}
              </span>
            </div>
          </div>

          <div className={styles.actions}>
            {!isLastLevel ? (
              <button onClick={onNextLevel} className={styles.primaryBtn} aria-label="Play Next Level">
                <span>Next Level</span>
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="5" y1="12" x2="19" y2="12" />
                  <polyline points="12 5 19 12 12 19" />
                </svg>
              </button>
            ) : (
              <button
                onClick={() => {
                  onOpenPicker();
                  onClose();
                }}
                className={styles.primaryBtn}
                aria-label="All Packs Completed! Return to Levels List"
              >
                All Levels Complete!
              </button>
            )}

            <div className={styles.secondaryActions}>
              <button onClick={onReplay} className={styles.secondaryBtn} aria-label="Replay this level">
                Replay
              </button>
              <button
                onClick={() => {
                  onOpenPicker();
                  onClose();
                }}
                className={styles.secondaryBtn}
                aria-label="View level list"
              >
                Levels
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
export default CompletionModal;
