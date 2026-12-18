import amangeldinov from '../../assets/team/amangeldinov.jpg';
import bakirov from '../../assets/team/bakirov.jpg';
import kabdygali from '../../assets/team/kabdygali.jpg';
import mussa from '../../assets/team/mussa.jpg';
import { useLanguage } from '../../contexts/LanguageContext';
import layout from '../site/layout.module.css';
import styles from './Team.module.css';

// Names stay in Latin script in both languages, as on the founders' bylines and LinkedIn
// profiles. Roles, expertise and education are translated; education, email and LinkedIn
// are shown only for members who have them.
interface Member {
  id: string;
  name: string;
  photo: string;
  email?: string;
  linkedin?: string;
}

const MEMBERS: Member[] = [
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
  {
    id: 'amangeldinov',
    name: 'Alisher Amangeldinov',
    photo: amangeldinov,
    email: 'amangeldinov@numenint.com',
    linkedin: 'https://www.linkedin.com/in/alisher-amangeldinov-12ba59309/',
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
          {MEMBERS.map((member) => {
            const copy = t(`home.team.members.${member.id}`);
            return (
              <li key={member.id} className={styles.member}>
                {/* The headshot sits inside the brand's open ring, at the monogram's size. */}
                <div className={styles.portrait}>
                  <img
                    src={member.photo}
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
                <h3 className={styles.name}>{member.name}</h3>
                <p className={styles.role}>{copy.role}</p>
                <p className={styles.expertise}>{copy.expertise}</p>
                {copy.education && <p className={styles.education}>{copy.education}</p>}
                {(member.email || member.linkedin) && (
                  <div className={styles.contact}>
                    {member.email && (
                      <a href={`mailto:${member.email}`} className={layout.textLink}>
                        {member.email}
                      </a>
                    )}
                    {member.linkedin && (
                      <a
                        href={member.linkedin}
                        className={layout.textLink}
                        aria-label={(t('home.team.linkedin') as string).replace('{name}', member.name)}
                      >
                        LinkedIn
                      </a>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
