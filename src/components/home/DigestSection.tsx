import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useArticles } from '../../contexts/ArticlesContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { byNewest } from '../../data/articles';
import { digestHeadings, isDigest } from '../../lib/digests';
import { formatFullDate, formatWeekday, localizeReadTime } from '../../lib/format';
import { DigestRows } from '../digest/DigestRows';
import layout from '../site/layout.module.css';
import styles from './DigestSection.module.css';

const EARLIER_COUNT = 5;

// The newest daily digest in a panel, the five before it as rows, and a link to the archive.
// A digest is an article with type "Daily Digest"; it opens on the article page.
export function DigestSection() {
  const { t, language } = useLanguage();
  const { articles, loading, error } = useArticles();

  const digests = useMemo(() => articles.filter(isDigest).sort(byNewest), [articles]);
  const [latest, ...older] = digests;
  const earlier = older.slice(0, EARLIER_COUNT);
  const headings = useMemo(() => (latest ? digestHeadings(latest.content) : []), [latest]);

  let body;
  if (!latest) {
    // One quiet line instead of the panel: still loading, failed, or nothing published yet.
    const message = loading ? 'home.digest.loading' : error ? 'home.digest.error' : 'home.digest.empty';
    body = (
      <p className={styles.status} role={loading ? 'status' : undefined}>
        {t(message)}
      </p>
    );
  } else {
    const href = `/article/${latest.id}`;
    body = (
      <div className={styles.grid}>
        <article className={styles.latest} aria-labelledby="digest-latest-title">
          <p className={styles.label}>{formatWeekday(latest.date, language)}</p>
          <p className={styles.date}>
            <time dateTime={latest.date}>{formatFullDate(latest.date, language)}</time>
          </p>
          <h3 id="digest-latest-title" className={styles.title}>
            <Link to={href} className={styles.titleLink}>
              {latest.title}
            </Link>
          </h3>
          <p className={styles.summary}>{latest.excerpt}</p>

          {headings.length > 0 && (
            <>
              <p id="digest-contents" className={`${styles.label} ${styles.contentsLabel}`}>
                {t('home.digest.inThisDigest')}
              </p>
              <ol className={styles.contents} aria-labelledby="digest-contents">
                {headings.map((heading, i) => (
                  <li key={i} className={styles.contentsItem}>
                    {/* The list already numbers the items for screen readers. */}
                    <span className={styles.contentsNumber} aria-hidden="true">
                      {i + 1}
                    </span>
                    {heading}
                  </li>
                ))}
              </ol>
            </>
          )}

          <div className={styles.actions}>
            <Link to={href} className={layout.button}>
              {t('home.digest.readDigest')}
            </Link>
            <span className={styles.readTime}>{localizeReadTime(latest.readTime, t('labels.readTime'))}</span>
          </div>
        </article>

        {earlier.length > 0 && (
          <div>
            <p id="digest-earlier" className={styles.label}>
              {t('home.digest.earlier')}
            </p>
            <DigestRows digests={earlier} labelledBy="digest-earlier" className={styles.earlierList} />
            <p className={styles.all}>
              <Link to="/digests" className={layout.textLink}>
                {t('home.digest.all')}
              </Link>
            </p>
          </div>
        )}
      </div>
    );
  }

  return (
    <section id="digest" className={styles.section} aria-labelledby="digest-title">
      <div className={`${layout.container} ${styles.inner}`}>
        <div className={styles.head}>
          <h2 id="digest-title" className={layout.h2}>
            {t('home.digest.title')}
          </h2>
          <p className={layout.lead}>{t('home.digest.intro')}</p>
        </div>
        {body}
      </div>
    </section>
  );
}
