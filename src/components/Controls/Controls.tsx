import styles from "./Controls.module.css";

interface ControlsProps {
  canUndo: boolean;
  onUndo: () => void;
  onRestart: () => void;
  onHint: () => void;
  onOpenPicker: () => void;
  moveCount: number;
}

export function Controls({
  canUndo,
  onUndo,
  onRestart,
  onHint,
  onOpenPicker,
  moveCount,
}: ControlsProps) {
  return (
    <div className={styles.controls} aria-label="Game controls">
      <button
        onClick={onUndo}
        disabled={!canUndo}
        className={styles.btn}
        aria-label="Undo last path edit"
        title="Undo (Ctrl+Z)"
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3 7v6h6" />
          <path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13" />
        </svg>
        <span>Undo</span>
      </button>

      <button
        onClick={onRestart}
        disabled={moveCount === 0}
        className={styles.btn}
        aria-label="Restart current level"
        title="Restart level"
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
          <path d="M21 3v5h-5" />
        </svg>
        <span>Reset</span>
      </button>

      <button
        onClick={onHint}
        className={styles.btn}
        aria-label="Show next correct move hint"
        title="Show Hint"
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5" />
          <path d="M9 18h6" />
          <path d="M10 22h4" />
        </svg>
        <span>Hint</span>
      </button>

      <button
        onClick={onOpenPicker}
        className={styles.btn}
        aria-label="Select Level from picker"
        title="Select Level"
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect width="7" height="9" x="3" y="3" rx="1" />
          <rect width="7" height="5" x="14" y="3" rx="1" />
          <rect width="7" height="9" x="14" y="12" rx="1" />
          <rect width="7" height="5" x="3" y="16" rx="1" />
        </svg>
        <span>Levels</span>
      </button>
    </div>
  );
}
export default Controls;
