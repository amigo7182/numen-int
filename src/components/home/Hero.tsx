import { useMemo, useState } from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import { formatCoord } from '../../lib/format';
import { GlobeInstrument } from '../globe/GlobeInstrument';
import { GLOBE_CITIES, SCAN_CITIES } from '../globe/globeData';
import { SectionLink } from '../site/SectionLink';
import layout from '../site/layout.module.css';
import styles from './Hero.module.css';

// One piece of state drives the hero: which capital is in focus. The globe reports its own
// moves through onFocusChange; the capital buttons set it. Focus changes are not announced
// (no aria-live), because the auto-scan moves every few seconds.
export function Hero() {
  const { t, language } = useLanguage();
  const [focus, setFocus] = useState(0);
  const city = SCAN_CITIES[focus];
  const titleLines: string[] = t('home.hero.titleLines');
  const cityNames = useMemo(
    () => Object.fromEntries(GLOBE_CITIES.map((c) => [c.id, t(`home.cities.${c.id}.name`) as string])),
    [t],
  );

  return (
    <section className={styles.hero} aria-labelledby="hero-title">
      <div className={`${layout.container} ${styles.inner}`}>
        <div className={styles.grid}>
          <div className={styles.left}>
            <h1 id="hero-title" className={`${styles.title} ${styles.o1}`}>
              {titleLines.map((line) => (
                <span key={line} className={styles.titleLine}>
                  {line}{' '}
                </span>
              ))}
              <span className="sr-only">{t('home.hero.forEurasia')}</span>
            </h1>
            <p className={`${styles.lead} ${styles.o3}`}>{t('home.hero.leadLeft')}</p>
          </div>

          <div className={`${styles.instrument} ${styles.o6}`}>
            <GlobeInstrument
              focusIndex={focus}
              onFocusChange={setFocus}
              labels={t('home.hero.compass')}
              ariaLabel={t('home.hero.globe')}
              cityNames={cityNames}
            />
          </div>

          <div className={styles.right}>
            {/* Hidden from screen readers: the h1 already ends with these words. */}
            <p className={`${styles.forEurasia} ${styles.o2}`} aria-hidden="true">
              {t('home.hero.forEurasia')}
            </p>
            <p className={`${styles.lead} ${styles.o4}`}>{t('home.hero.leadRight')}</p>
            <div className={`${styles.actions} ${styles.o5}`}>
              <SectionLink section="analysis" className={layout.button}>
                {t('home.hero.cta')}
              </SectionLink>
            </div>
          </div>

          <div className={`${styles.readout} ${styles.o7}`}>
            <p className={styles.focus}>
              <span className={styles.focusLabel}>{t('home.hero.inFocus')}</span>
              <span className={styles.focusPlace}>
                {t(`home.cities.${city.id}.name`)}, {t(`home.cities.${city.id}.country`)}
              </span>
              <span className={styles.focusCoords}>
                {formatCoord(city.lat, 'lat', language)}   {formatCoord(city.lon, 'lon', language)}
              </span>
            </p>
            <div role="group" aria-label={t('home.hero.capitals')} className={styles.capitals}>
              {SCAN_CITIES.map((c, i) => (
                <button
                  key={c.id}
                  type="button"
                  className={styles.capital}
                  aria-pressed={i === focus}
                  onClick={() => setFocus(i)}
                >
                  {t(`home.cities.${c.id}.name`)}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
