import { Link } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import type { Article } from '../../data/articles';
import { formatDayMonth } from '../../lib/format';
import styles from './DigestRows.module.css';

interface DigestRowsProps {
  digests: Article[];
  /** Spacing from the surrounding layout. */
  className?: string;
  /** Id of the visible label that names the list. */
  labelledBy?: string;
}

// One row per digest: its date ("17 Dec") and its title, linked to the digest's page.
export function DigestRows({ digests, className, labelledBy }: DigestRowsProps) {
  const { language } = useLanguage();
  return (
    <ol className={[styles.list, className].filter(Boolean).join(' ')} aria-labelledby={labelledBy}>
      {digests.map((digest) => (
        <li key={digest.id} className={styles.row}>
          <time className={styles.date} dateTime={digest.date}>
            {formatDayMonth(digest.date, language)}
          </time>
          <Link to={`/article/${digest.id}`} className={styles.title}>
            {digest.title}
          </Link>
        </li>
      ))}
    </ol>
  );
}
