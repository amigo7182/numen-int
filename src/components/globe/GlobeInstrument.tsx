import { Globe } from './Globe';
import styles from './GlobeInstrument.module.css';

interface GlobeInstrumentProps {
  focusIndex: number;
  onFocusChange?: (index: number) => void;
  autoScan?: boolean;
  showCorridors?: boolean;
  /** Cardinal labels, clockwise from the top. Pass translated strings for RU. */
  labels?: [string, string, string, string];
  ariaLabel?: string;
  className?: string;
  /** City names by id for the globe's hover label. Pass translated names for RU. */
  cityNames?: Record<string, string>;
}

// Geometry is in a 1000 x 1000 viewBox centred on (500, 500). The globe radius is
// 0.36 of the square (360 units, set in the engine), the ring sits at 382 units with
// gaps at 3 and 9 o'clock for the needles, exactly like the Numen mark.
export function GlobeInstrument({
  focusIndex,
  onFocusChange,
  autoScan = true,
  showCorridors = true,
  labels = ['Foresight', 'Signals', 'Scenarios', 'Risk'],
  ariaLabel,
  className,
  cityNames,
}: GlobeInstrumentProps) {
  const [north, east, south, west] = labels.map((l) => l.toUpperCase());
  return (
    <div className={[styles.root, className].filter(Boolean).join(' ')}>
      <svg className={`${styles.layer} ${styles.bg}`} viewBox="0 0 1000 1000" aria-hidden="true">
        <circle cx="500" cy="500" r="470" />
        <circle cx="500" cy="500" r="650" />
        <circle cx="500" cy="500" r="880" />
        <circle cx="500" cy="500" r="1140" />
        <line x1="-3200" y1="500" x2="4200" y2="500" />
        <line x1="500" y1="-900" x2="500" y2="1900" />
        <line x1="-1400" y1="-1400" x2="2400" y2="2400" />
        <line x1="-1400" y1="2400" x2="2400" y2="-1400" />
      </svg>

      <div className={styles.layer}>
        <Globe
          focusIndex={focusIndex}
          onFocusChange={onFocusChange}
          autoScan={autoScan}
          showCorridors={showCorridors}
          ariaLabel={ariaLabel}
          cityNames={cityNames}
        />
      </div>

      <svg className={`${styles.layer} ${styles.fg}`} viewBox="0 0 1000 1000" aria-hidden="true">
        <path className={styles.ring} d="M880.55 466.71 A382 382 0 0 0 119.45 466.71" />
        <path className={styles.ring} d="M880.55 533.29 A382 382 0 0 1 119.45 533.29" />
        <polygon className={styles.mark} points="1000,500 908,496.6 902,492.6 876,500 902,507.4 908,503.4" />
        <polygon className={styles.mark} points="0,500 92,496.6 98,492.6 124,500 98,507.4 92,503.4" />
        <circle className={styles.mark} cx="500" cy="62" r="8" />
        <circle className={styles.mark} cx="500" cy="938" r="8" />
        <line className={styles.tick} x1="500" y1="0" x2="500" y2="36" />
        <line className={styles.tick} x1="500" y1="964" x2="500" y2="1000" />
        <circle className={styles.sight} cx="500" cy="500" r="17" />
        <line className={styles.sight} x1="500" y1="469" x2="500" y2="482" />
        <line className={styles.sight} x1="500" y1="518" x2="500" y2="531" />
        <line className={styles.sight} x1="469" y1="500" x2="482" y2="500" />
        <line className={styles.sight} x1="518" y1="500" x2="531" y2="500" />
        <text className={styles.card} x="522" y="68">{north}</text>
        <text className={`${styles.card} ${styles.cardEnd}`} x="1000" y="476">{east}</text>
        <text className={styles.card} x="522" y="944">{south}</text>
        <text className={styles.card} x="0" y="476">{west}</text>
      </svg>
    </div>
  );
}
