import markWhite from '../../assets/brand/numen-mark-white.png';
import { useLanguage } from '../../contexts/LanguageContext';
import { PODCAST } from '../../data/podcast';
import { SectionLink } from './SectionLink';
import layout from './layout.module.css';
import styles from './SiteFooter.module.css';

const INSTAGRAM_URL = 'https://www.instagram.com/numen_intel/';

export function SiteFooter() {
  const { t } = useLanguage();
  const year = new Date().getFullYear();

  return (
    <footer className={`${styles.footer} on-dark`}>
      <div className={`${layout.container} ${styles.inner}`}>
        <div className={styles.top}>
          <div className={styles.brand}>
            <img src={markWhite} alt="" width={104} height={98} className={styles.mark} loading="lazy" decoding="async" />
            <p className={styles.wordmark}>NUMEN</p>
            <p className={styles.tagline}>{t('footer.tagline')}</p>
          </div>

          <nav aria-label={t('footer.whatWeDo')} className={styles.column}>
            <p className={styles.columnTitle}>{t('footer.whatWeDo')}</p>
            {['platform', 'forecasting', 'advisory', 'risks'].map((id) => (
              <SectionLink key={id} section={id} className={styles.link}>
                {t(`nav.${id}`)}
              </SectionLink>
            ))}
          </nav>

          <nav aria-label={t('footer.company')} className={styles.column}>
            <p className={styles.columnTitle}>{t('footer.company')}</p>
            {['digest', 'central-asia', 'analysis', 'podcast', 'team', 'mission'].map((id) => (
              <SectionLink key={id} section={id} className={styles.link}>
                {t(`nav.${id}`)}
              </SectionLink>
            ))}
          </nav>

          <nav aria-label={t('footer.podcast')} className={styles.column}>
            <p className={styles.columnTitle}>{t('footer.podcast')}</p>
            <a href={PODCAST.appleUrl} className={styles.link}>
              Apple Podcasts
            </a>
            <a href={PODCAST.youtubeUrl} className={styles.link}>
              YouTube
            </a>
            <a href={PODCAST.instagramUrl} className={styles.link}>
              Instagram
            </a>
          </nav>

          <nav aria-label={t('footer.follow')} className={styles.column}>
            <p className={styles.columnTitle}>{t('footer.follow')}</p>
            <a href={INSTAGRAM_URL} className={styles.link}>
              Instagram
            </a>
          </nav>
        </div>

        <div className={styles.bottom}>
          <span>© {year} Numen</span>
          <span>numenint.com</span>
        </div>
      </div>
    </footer>
  );
}
