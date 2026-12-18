import type { ReactNode } from 'react';
import cover from '../assets/podcast/idealnyi-shtorm-cover-light.jpg';
import { useLanguage } from '../contexts/LanguageContext';
import { PODCAST, RECENT_EPISODES } from '../data/podcast';
import { formatDuration, formatShortDate, type DurationTemplates } from '../lib/format';
import layout from './site/layout.module.css';
import styles from './PodcastSection.module.css';

// Every link here leaves the site, so each opens in a new tab and says so to screen readers.
function ExternalLink({ href, className, children }: { href: string; className: string; children: ReactNode }) {
  const { t } = useLanguage();
  return (
    <a href={href} className={className} target="_blank" rel="noopener noreferrer">
      {children}
      <span className="sr-only"> {t('home.podcast.newTab')}</span>
    </a>
  );
}

// The second maroon band (straight edges): the podcast «Идеальный шторм», its listening links
// and the newest episodes. Show and episode data come from src/data/podcast.ts.
export function PodcastSection() {
  const { t, language } = useLanguage();
  // The English glosses of the Russian titles are for English readers only.
  const showGlosses = language === 'en';
  const durations: DurationTemplates = t('home.podcast.duration');

  return (
    <section id="podcast" className={`${styles.section} on-dark`} aria-labelledby="podcast-title">
      <div className={`${layout.container} ${styles.inner}`}>
        <div className={styles.grid}>
          <div className={styles.art}>
            <img
              src={cover}
              alt={t('home.podcast.coverAlt')}
              width={1000}
              height={1000}
              loading="lazy"
              decoding="async"
              className={styles.cover}
            />
          </div>

          <div>
            <h2 id="podcast-title" lang="ru" className={styles.title}>
              {PODCAST.title}
            </h2>
            <p className={styles.byline}>{(t('home.podcast.byline') as string).replace('{subtitle}', PODCAST.subtitle)}</p>
            <p className={styles.description}>{t('home.podcast.description')}</p>

            <div className={styles.actions}>
              <ExternalLink href={PODCAST.appleUrl} className={styles.buttonLight}>
                {t('home.podcast.listenApple')}
              </ExternalLink>
              <ExternalLink href={PODCAST.youtubeUrl} className={styles.buttonGhost}>
                {t('home.podcast.watchYoutube')}
              </ExternalLink>
              <ExternalLink href={PODCAST.instagramUrl} className={`${styles.textLink} ${styles.instagram}`}>
                {t('home.podcast.instagram')}
              </ExternalLink>
            </div>

            <h3 id="podcast-episodes" className={styles.episodesTitle}>
              {t('home.podcast.recent')}
            </h3>
            <ol className={styles.episodes} aria-labelledby="podcast-episodes">
              {RECENT_EPISODES.map((episode) => (
                <li key={episode.number} className={styles.episode}>
                  <span className={styles.number}>{episode.number}</span>
                  <div>
                    <ExternalLink href={episode.url} className={styles.episodeLink}>
                      <span lang="ru">{episode.title}</span>
                    </ExternalLink>
                    {showGlosses && <p className={styles.gloss}>{episode.subtitle}</p>}
                    <p className={styles.meta}>
                      <time dateTime={episode.date}>{formatShortDate(episode.date, language)}</time>
                      <span>{formatDuration(episode.durationMinutes, durations)}</span>
                    </p>
                  </div>
                </li>
              ))}
            </ol>

            <p className={styles.all}>
              <ExternalLink href={PODCAST.appleUrl} className={`${styles.textLink} ${styles.allLink}`}>
                {t('home.podcast.allEpisodes')}
              </ExternalLink>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
