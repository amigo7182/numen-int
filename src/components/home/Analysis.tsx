import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useArticles } from '../../contexts/ArticlesContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { formatShortDate, localizeReadTime } from '../../lib/format';
import { dataLabel } from '../../lib/labels';
import layout from '../site/layout.module.css';
import styles from './Analysis.module.css';

const ALL = 'All';

// Newest first: by date, then by id for articles published the same day.
function byNewest(a: { date: string; id: number }, b: { date: string; id: number }) {
  if (a.date !== b.date) return a.date < b.date ? 1 : -1;
  return b.id - a.id;
}

export function Analysis() {
  const { t, language } = useLanguage();
  const { articles, loading, error } = useArticles();
  const [filter, setFilter] = useState(ALL);

  const sorted = useMemo(() => [...articles].sort(byNewest), [articles]);
  // A pill for every category with at least one article, in order of the newest article in it.
  const categories = useMemo(() => [...new Set(sorted.map((a) => a.category))], [sorted]);
  const active = categories.includes(filter) ? filter : ALL;
  const shown = active === ALL ? sorted : sorted.filter((a) => a.category === active);
  const [featured, ...rest] = shown;

  const readTimeTemplate: string | null = t('labels.readTime');
  const typeLabel = (value: string) => dataLabel(t, 'types', value);
  const categoryLabel = (value: string) => dataLabel(t, 'categories', value);
  const readTime = (value: string) => localizeReadTime(value, readTimeTemplate);

  let body;
  if (!sorted.length) {
    // Quiet states: a short line of text, never an empty section.
    const message = loading ? 'home.analysis.loading' : error ? 'home.analysis.error' : 'home.analysis.empty';
    body = (
      <p className={styles.status} role={loading ? 'status' : undefined}>
        {t(message)}
      </p>
    );
  } else {
    body = (
      <div className={styles.grid}>
        <article className={styles.featured}>
          <p className={styles.kicker}>
            <span>{typeLabel(featured.type)}</span>
            <span>{categoryLabel(featured.category)}</span>
          </p>
          <h3 className={styles.featuredTitle}>
            <Link to={`/article/${featured.id}`} className={styles.titleLink}>
              {featured.title}
            </Link>
          </h3>
          <p className={styles.featuredMeta}>
            <time dateTime={featured.date}>{formatShortDate(featured.date, language)}</time>
            <span>{readTime(featured.readTime)}</span>
            <span>{featured.author}</span>
          </p>
          <p className={styles.readMore}>
            <Link to={`/article/${featured.id}`} className={layout.textLink}>
              {t('home.analysis.readArticle')}
            </Link>
          </p>
        </article>

        {rest.length > 0 && (
          <ol className={styles.list}>
            {rest.map((article) => (
              <li key={article.id} className={styles.row}>
                <time className={styles.rowDate} dateTime={article.date}>
                  {formatShortDate(article.date, language)}
                </time>
                <div>
                  <Link to={`/article/${article.id}`} className={`${styles.titleLink} ${styles.rowTitle}`}>
                    {article.title}
                  </Link>
                  <p className={styles.rowMeta}>
                    <span>{typeLabel(article.type)}</span>
                    <span>{categoryLabel(article.category)}</span>
                    <span>{readTime(article.readTime)}</span>
                  </p>
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>
    );
  }

  return (
    <section id="analysis" className={styles.section} aria-labelledby="analysis-title">
      <div className={`${layout.container} ${styles.inner}`}>
        <div className={styles.head}>
          <div className={styles.intro}>
            <h2 id="analysis-title" className={layout.h2}>
              {t('home.analysis.title')}
            </h2>
            <p className={layout.lead}>{t('home.analysis.intro')}</p>
          </div>
          {categories.length > 0 && (
            <div role="group" aria-label={t('home.analysis.filters')} className={styles.filters}>
              {[ALL, ...categories].map((category) => (
                <button
                  key={category}
                  type="button"
                  className={styles.filter}
                  aria-pressed={category === active}
                  onClick={() => setFilter(category)}
                >
                  {category === ALL ? t('home.analysis.all') : categoryLabel(category)}{' '}
                  <span className={styles.count}>
                    {category === ALL ? sorted.length : sorted.filter((a) => a.category === category).length}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
        {body}
      </div>
    </section>
  );
}
