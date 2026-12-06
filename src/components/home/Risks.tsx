import { useLanguage } from '../../contexts/LanguageContext';
import layout from '../site/layout.module.css';
import styles from './Risks.module.css';

// The six risk areas the analysis follows, from the previous site's risk-module list.
const AREAS = ['political', 'economic', 'social', 'trade', 'energy', 'water'] as const;

export function Risks() {
  const { t } = useLanguage();

  return (
    <section id="risks" className={styles.section} aria-labelledby="risks-title">
      <div className={`${layout.container} ${styles.inner}`}>
        <div className={styles.head}>
          <h2 id="risks-title" className={layout.h2}>
            {t('home.risks.title')}
          </h2>
          <p className={layout.lead}>{t('home.risks.intro')}</p>
        </div>
        <ul className={styles.grid}>
          {AREAS.map((id) => (
            <li key={id} className={styles.area}>
              <h3 className={styles.name}>{t(`home.risks.areas.${id}.name`)}</h3>
              <p className={styles.description}>{t(`home.risks.areas.${id}.description`)}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
