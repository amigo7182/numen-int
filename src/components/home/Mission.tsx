import { useLanguage } from '../../contexts/LanguageContext';
import layout from '../site/layout.module.css';
import styles from './Mission.module.css';

// Mission, vision and values, from the previous site's mission section.
const VALUES = ['precision', 'innovation', 'integrity', 'expertise'] as const;

export function Mission() {
  const { t } = useLanguage();

  return (
    <section id="mission" className={styles.section} aria-labelledby="mission-title">
      <div className={`${layout.container} ${styles.inner}`}>
        <div className={styles.head}>
          <h2 id="mission-title" className={layout.h2}>
            {t('home.mission.title')}
          </h2>
          <p className={layout.lead}>{t('home.mission.statement')}</p>
        </div>

        <div className={styles.vision}>
          <h3 className={styles.label}>{t('home.mission.visionTitle')}</h3>
          <p className={styles.visionText}>{t('home.mission.vision')}</p>
        </div>

        <div className={styles.values}>
          <h3 className={styles.label}>{t('home.mission.valuesTitle')}</h3>
          <ul className={styles.valueGrid}>
            {VALUES.map((id) => (
              <li key={id} className={styles.value}>
                <h4 className={styles.valueName}>{t(`home.mission.values.${id}.name`)}</h4>
                <p className={styles.valueText}>{t(`home.mission.values.${id}.description`)}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
