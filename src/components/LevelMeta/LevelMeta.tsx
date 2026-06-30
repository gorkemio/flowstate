import styles from "./LevelMeta.module.css";

interface LevelMetaProps {
  levelIndex: number;
  levelTitle: string;
  packName: string;
  moves: number;
  bestMoves?: number;
  completedCount: number;
  totalCount: number;
}

export function LevelMeta({
  levelIndex,
  levelTitle,
  packName,
  moves,
  bestMoves,
  completedCount,
  totalCount,
}: LevelMetaProps) {
  return (
    <section className={styles.container} aria-label="Level Information">
      <div className={styles.levelInfo}>
        <span className={styles.packName}>{packName}</span>
        <h2 className={styles.levelName}>
          Level {levelIndex.toString().padStart(2, "0")} • {levelTitle}
        </h2>
      </div>

      <div className={styles.stats}>
        <div className={styles.statCard}>
          <span className={styles.statLabel}>Moves</span>
          <span className={styles.statVal}>{moves}</span>
        </div>

        <div className={styles.statCard}>
          <span className={styles.statLabel}>Best</span>
          <span className={styles.statVal}>{bestMoves !== undefined ? bestMoves : "-"}</span>
        </div>

        <div className={styles.statCard} aria-label={`Completed levels: ${completedCount} of ${totalCount}`}>
          <span className={styles.statLabel}>Completed</span>
          <span className={styles.statVal}>
            {completedCount}/{totalCount}
          </span>
        </div>
      </div>
    </section>
  );
}
export default LevelMeta;
