import { useLanguage } from '../../contexts/LanguageContext';
import layout from '../site/layout.module.css';
import styles from './CentralAsia.module.css';

// Why the region matters, the gap in how it is covered, and where Numen fits. Adapted from
// the previous site's closing section, without its unsourced figures.
export function CentralAsia() {
  const { t } = useLanguage();
  const reasons: string[] = t('home.region.reasons');

  return (
    <section id="central-asia" className={styles.section} aria-labelledby="region-title">
      <div className={`${layout.container} ${styles.inner}`}>
        <div className={styles.head}>
          <h2 id="region-title" className={layout.h2}>
            {t('home.region.title')}
          </h2>
          <p className={layout.lead}>{t('home.region.intro')}</p>
        </div>

        <div className={styles.why}>
          <h3 className={styles.whyTitle}>{t('home.region.whyTitle')}</h3>
          <ol className={styles.reasons}>
            {reasons.map((reason, i) => (
              <li key={reason} className={styles.reason}>
                {/* The list already numbers the rows for screen readers. */}
                <span className={styles.numeral} aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <p className={styles.reasonText}>{reason}</p>
              </li>
            ))}
          </ol>
        </div>

        <div className={styles.pair}>
          <div className={styles.card}>
            <h3 className={styles.cardTitle}>{t('home.region.gapTitle')}</h3>
            <p className={styles.cardText}>{t('home.region.gapText')}</p>
          </div>
          <div className={styles.card}>
            <h3 className={styles.cardTitle}>{t('home.region.answerTitle')}</h3>
            <p className={styles.cardText}>{t('home.region.answerText')}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
