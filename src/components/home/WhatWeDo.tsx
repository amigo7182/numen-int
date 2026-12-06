import { useLanguage } from '../../contexts/LanguageContext';
import layout from '../site/layout.module.css';
import styles from './WhatWeDo.module.css';

const SERVICES = ['platform', 'forecasting', 'advisory'] as const;

export function WhatWeDo() {
  const { t } = useLanguage();

  return (
    <section id="what-we-do" className={`${styles.band} on-dark`} aria-labelledby="wwd-title">
      <div className={`${layout.container} ${styles.inner}`}>
        <div className={styles.head}>
          <h2 id="wwd-title" className={layout.h2}>
            {t('home.services.title')}
          </h2>
          <p className={styles.intro}>{t('home.services.intro')}</p>
        </div>
        <ol className={styles.services}>
          {SERVICES.map((id, i) => (
            <li key={id} id={id} className={styles.service}>
              {/* The list already numbers the rows for screen readers. */}
              <span className={styles.numeral} aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </span>
              <h3 className={styles.name}>{t(`home.services.${id}.name`)}</h3>
              <p className={styles.label}>{t(`home.services.${id}.label`)}</p>
              <p className={styles.description}>{t(`home.services.${id}.description`)}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
