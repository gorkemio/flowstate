import { useEffect, useRef } from "react";
import styles from "./HelpModal.module.css";

interface HelpModalProps {
  onClose: () => void;
}

export function HelpModal({ onClose }: HelpModalProps) {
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

    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleTab);
    window.addEventListener("keydown", handleEsc);
    return () => {
      window.removeEventListener("keydown", handleTab);
      window.removeEventListener("keydown", handleEsc);
    };
  }, [onClose]);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className={`${styles.modal} modal-content`}
        onClick={(e) => e.stopPropagation()}
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="help-title"
      >
        <div className={styles.header}>
          <h3 id="help-title" className={styles.title}>
            How to Play
          </h3>
          <button onClick={onClose} className={styles.closeBtn} aria-label="Close Help Menu">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className={styles.body}>
          <div className={styles.section}>
            <h4 className={styles.sectionTitle}>Objective</h4>
            <p className={styles.text}>
              Connect matching letter/color endpoints with paths. Fill every cell of the grid (if required) without paths intersecting.
            </p>
          </div>

          <div className={styles.section}>
            <h4 className={styles.sectionTitle}>Touch & Mouse Controls</h4>
            <ul className={styles.list}>
              <li>Drag from any endpoint to begin drawing.</li>
              <li>Move to adjacent cells horizontally or vertically.</li>
              <li>Drag backward along your own path to retract it.</li>
            </ul>
          </div>

          <div className={styles.section}>
            <h4 className={styles.sectionTitle}>Keyboard Controls</h4>
            <ul className={styles.list}>
              <li>
                <kbd className={styles.kbd}>Tab</kbd>: Focus the game board.
              </li>
              <li>
                <kbd className={styles.kbd}>Arrows</kbd>: Navigate focused cell.
              </li>
              <li>
                <kbd className={styles.kbd}>Space</kbd> / <kbd className={styles.kbd}>Enter</kbd>: Select endpoint / Start drawing mode.
              </li>
              <li>
                <kbd className={styles.kbd}>Arrows</kbd> (in Drawing Mode): Extend path orthogonally.
              </li>
              <li>
                <kbd className={styles.kbd}>Esc</kbd> / <kbd className={styles.kbd}>Backspace</kbd>: Exit drawing mode / cancel active path.
              </li>
              <li>
                <kbd className={styles.kbd}>Ctrl + Z</kbd>: Undo.
              </li>
            </ul>
          </div>
        </div>

        <button onClick={onClose} className={styles.gotItBtn} aria-label="Close tutorial dialog">
          Got it
        </button>
      </div>
    </div>
  );
}
export default HelpModal;
