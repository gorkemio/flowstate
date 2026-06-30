import React, { useEffect, useRef } from "react";
import styles from "./LevelPicker.module.css";
import { LEVELS } from "../../game/levels";
import { LevelProgress } from "../../game/storage";

interface LevelPickerProps {
  activeLevelId: string;
  completedLevels: Record<string, LevelProgress>;
  onSelectLevel: (id: string) => void;
  onClose: () => void;
}

export function LevelPicker({
  activeLevelId,
  completedLevels,
  onSelectLevel,
  onClose,
}: LevelPickerProps) {
  const modalRef = useRef<HTMLDivElement>(null);

  // Focus trap inside the level picker modal
  useEffect(() => {
    const focusableElements = modalRef.current?.querySelectorAll(
      'button, [tabindex="0"]'
    ) as NodeListOf<HTMLElement>;

    if (focusableElements && focusableElements.length > 0) {
      focusableElements[0].focus();
    }

    const handleTabKey = (e: KeyboardEvent) => {
      if (e.key !== "Tab" || !focusableElements) return;

      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];

      if (e.shiftKey) {
        if (document.activeElement === firstElement) {
          lastElement.focus();
          e.preventDefault();
        }
      } else {
        if (document.activeElement === lastElement) {
          firstElement.focus();
          e.preventDefault();
        }
      }
    };

    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleTabKey);
    window.addEventListener("keydown", handleEsc);
    return () => {
      window.removeEventListener("keydown", handleTabKey);
      window.removeEventListener("keydown", handleEsc);
    };
  }, [onClose]);

  // Group levels by packId
  const packs = React.useMemo(() => {
    const map: Record<string, { name: string; levels: typeof LEVELS }> = {};
    for (const level of LEVELS) {
      if (!map[level.packId]) {
        map[level.packId] = { name: level.packName, levels: [] };
      }
      map[level.packId].levels.push(level);
    }
    return Object.entries(map);
  }, []);

  // Determine if a level is unlocked
  const isLevelUnlocked = (levelId: string): boolean => {
    const idx = LEVELS.findIndex((l) => l.id === levelId);
    if (idx === 0) return true; // first level always unlocked

    const prevLevel = LEVELS[idx - 1];
    return !!completedLevels[prevLevel.id];
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className={`${styles.modal} modal-content`}
        onClick={(e) => e.stopPropagation()}
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-label="Level Select Menu"
      >
        <div className={styles.header}>
          <h3 className={styles.title}>Select Flow Level</h3>
          <button
            onClick={onClose}
            className={styles.closeBtn}
            aria-label="Close Level Selection"
          >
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

        <div className={styles.packList}>
          {packs.map(([packId, pack]) => (
            <div key={packId} className={styles.packSection}>
              <h4 className={styles.packHeader}>{pack.name}</h4>
              <div className={styles.grid}>
                {pack.levels.map((lvl) => {
                  const unlocked = isLevelUnlocked(lvl.id);
                  const completed = !!completedLevels[lvl.id];
                  const isActive = lvl.id === activeLevelId;

                  let cardClassName = styles.levelCard;
                  if (isActive) cardClassName += ` ${styles.active}`;
                  if (completed) cardClassName += ` ${styles.completed}`;
                  if (!unlocked) cardClassName += ` ${styles.locked}`;

                  return (
                    <button
                      key={lvl.id}
                      className={cardClassName}
                      disabled={!unlocked}
                      onClick={() => {
                        onSelectLevel(lvl.id);
                        onClose();
                      }}
                      aria-label={`Level ${lvl.index}: ${lvl.title}. ${
                        !unlocked ? "Locked" : completed ? "Completed" : "Uncompleted"
                      }`}
                    >
                      <span className={styles.levelNum}>{lvl.index}</span>
                      {completed && (
                        <div className={styles.checkIcon}>
                          <svg
                            width="10"
                            height="10"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="3.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                        </div>
                      )}
                      {!unlocked && (
                        <div className={styles.lockIcon}>
                          <svg
                            width="10"
                            height="10"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="3"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
                            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                          </svg>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
export default LevelPicker;
