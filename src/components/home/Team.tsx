import bakirov from '../../assets/team/bakirov.jpg';
import kabdygali from '../../assets/team/kabdygali.jpg';
import mussa from '../../assets/team/mussa.jpg';
import { useLanguage } from '../../contexts/LanguageContext';
import layout from '../site/layout.module.css';
import styles from './Team.module.css';

// Names stay in Latin script in both languages, as on the founders' bylines and LinkedIn
// profiles. Roles, expertise and education are translated.
const FOUNDERS = [
  {
    id: 'kabdygali',
    name: 'Talgat Kabdygali',
    photo: kabdygali,
    email: 'kabdygali@numenint.com',
    linkedin: 'https://www.linkedin.com/in/talgat-kabdygali-820895195/',
  },
  {
    id: 'mussa',
    name: 'Aidynbek Mussa',
    photo: mussa,
    email: 'mussa@numenint.com',
    linkedin: 'https://www.linkedin.com/in/aidynbekmussa/',
  },
  {
    id: 'bakirov',
    name: 'Sagit Bakirov',
    photo: bakirov,
    email: 'bakirov@numenint.com',
    linkedin: 'https://www.linkedin.com/in/sagitbakirov/',
  },
];

export function Team() {
  const { t } = useLanguage();

  return (
    <section id="team" className={styles.section} aria-labelledby="team-title">
      <div className={`${layout.container} ${styles.inner}`}>
        <div className={styles.head}>
          <h2 id="team-title" className={layout.h2}>
            {t('home.team.title')}
          </h2>
          <p className={layout.lead}>{t('home.team.intro')}</p>
        </div>
        <ul className={styles.grid}>
          {FOUNDERS.map((founder) => (
            <li key={founder.id} className={styles.member}>
              {/* The headshot sits inside the brand's open ring, at the monogram's size. */}
              <div className={styles.portrait}>
                <img
                  src={founder.photo}
                  alt=""
                  width={66}
                  height={66}
                  loading="lazy"
                  decoding="async"
                  className={styles.photo}
                />
                <svg className={styles.ring} viewBox="0 0 100 100" aria-hidden="true">
                  <path d="M95.83 45.99 A46 46 0 0 0 4.17 45.99" />
                  <path d="M95.83 54.01 A46 46 0 0 1 4.17 54.01" />
                </svg>
              </div>
              <h3 className={styles.name}>{founder.name}</h3>
              <p className={styles.role}>{t(`home.team.members.${founder.id}.role`)}</p>
              <p className={styles.expertise}>{t(`home.team.members.${founder.id}.expertise`)}</p>
              <p className={styles.education}>{t(`home.team.members.${founder.id}.education`)}</p>
              <div className={styles.contact}>
                <a href={`mailto:${founder.email}`} className={layout.textLink}>
                  {founder.email}
                </a>
                <a
                  href={founder.linkedin}
                  className={layout.textLink}
                  aria-label={(t('home.team.linkedin') as string).replace('{name}', founder.name)}
                >
                  LinkedIn
                </a>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
