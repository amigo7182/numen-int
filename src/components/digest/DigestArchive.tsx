import { useMemo } from 'react';
import { useArticles } from '../../contexts/ArticlesContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { byNewest } from '../../data/articles';
import { groupByMonth, isDigest } from '../../lib/digests';
import { formatMonthYear } from '../../lib/format';
import { useDocumentTitle } from '../../lib/useDocumentTitle';
import { SectionLink } from '../site/SectionLink';
import { SiteFooter } from '../site/SiteFooter';
import { SiteHeader } from '../site/SiteHeader';
import layout from '../site/layout.module.css';
import { DigestRows } from './DigestRows';
import styles from './DigestArchive.module.css';

// #/digests: every daily digest, newest first, grouped by month, in the homepage's row style.
export function DigestArchive() {
  const { t, language } = useLanguage();
  const { articles, loading, error } = useArticles();
  useDocumentTitle(`${t('home.digest.archive.title')} · ${t('meta.siteTitle')}`);

  const months = useMemo(() => groupByMonth(articles.filter(isDigest).sort(byNewest)), [articles]);

  return (
    <div className={layout.site}>
      <SiteHeader />
      <main className={styles.main}>
        <div className={layout.container}>
          <div className={styles.column}>
            <p className={styles.back}>
              <SectionLink section="digest" className={styles.backLink}>
                <span aria-hidden="true">← </span>
                {t('home.digest.back')}
              </SectionLink>
            </p>
            <h1 className={styles.title}>{t('home.digest.archive.title')}</h1>
            <p className={`${layout.lead} ${styles.intro}`}>{t('home.digest.archive.intro')}</p>

            {months.length === 0 ? (
              <p className={styles.status} role={loading ? 'status' : undefined}>
                {t(loading ? 'home.digest.archive.loading' : error ? 'home.digest.error' : 'home.digest.empty')}
              </p>
            ) : (
              <div className={styles.months}>
                {months.map(({ month, items }) => (
                  <section key={month} className={styles.month} aria-labelledby={`digests-${month}`}>
                    <h2 id={`digests-${month}`} className={styles.monthTitle}>
                      {formatMonthYear(items[0].date, language)}
                    </h2>
                    <DigestRows digests={items} className={styles.rows} />
                  </section>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
