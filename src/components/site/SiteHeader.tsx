import { type MouseEvent, useEffect, useRef, useState } from 'react';
import ringMark from '../../assets/brand/numen-ring-maroon.png';
import { useLanguage, type Language } from '../../contexts/LanguageContext';
import { HomeLink } from './HomeLink';
import { SectionLink } from './SectionLink';
import layout from './layout.module.css';
import styles from './SiteHeader.module.css';

const NAV_SECTIONS = ['platform', 'forecasting', 'advisory', 'analysis', 'podcast', 'team'] as const;
const LANGUAGES: Language[] = ['en', 'ru'];
const LANGUAGE_NAMES: Record<Language, string> = { en: 'English', ru: 'Русский' };

function LanguageSwitch({ className }: { className: string }) {
  const { language, setLanguage, t } = useLanguage();
  return (
    <div role="group" aria-label={t('header.language')} className={className}>
      {LANGUAGES.map((lang) => (
        <button
          key={lang}
          type="button"
          lang={lang}
          title={LANGUAGE_NAMES[lang]}
          aria-pressed={language === lang}
          className={styles.langButton}
          onClick={() => setLanguage(lang)}
        >
          <span className={styles.langLabel}>{lang.toUpperCase()}</span>
        </button>
      ))}
    </div>
  );
}

// Not sticky. Below 1200px the links collapse into a "Menu" button that opens a stacked
// panel; below 560px the language switch moves into that panel too.
export function SiteHeader() {
  const { t } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);

  // Escape closes the menu and returns focus to its button.
  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setMenuOpen(false);
      menuButton.current?.focus();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);

  // "#main" would be read as a route by HashRouter, so the skip link moves focus itself.
  function skipToContent(event: MouseEvent<HTMLAnchorElement>) {
    event.preventDefault();
    const main = document.querySelector('main');
    if (!main) return;
    main.setAttribute('tabindex', '-1');
    main.focus();
  }

  return (
    <header className={styles.header}>
      <a href="#/" className={styles.skipLink} onClick={skipToContent}>
        {t('header.skip')}
      </a>
      <div className={`${layout.container} ${styles.bar}`}>
        <HomeLink className={styles.brand} aria-label={t('header.homeLabel')}>
          <img src={ringMark} alt="" width={46} height={46} className={styles.mark} />
          <span className={styles.wordmark}>NUMEN</span>
        </HomeLink>

        <nav className={styles.navLinks} aria-label={t('header.primaryNav')}>
          {NAV_SECTIONS.map((id) => (
            <SectionLink key={id} section={id} className={styles.navLink}>
              {t(`nav.${id}`)}
            </SectionLink>
          ))}
        </nav>

        <div className={styles.actions}>
          <LanguageSwitch className={styles.langBar} />
          <button
            ref={menuButton}
            type="button"
            className={styles.menuButton}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? t('header.close') : t('header.menu')}
          </button>
        </div>
      </div>

      <nav id="mobile-menu" className={styles.mobileMenu} aria-label={t('header.menuNav')} hidden={!menuOpen}>
        {NAV_SECTIONS.map((id) => (
          <SectionLink key={id} section={id} className={styles.mobileLink} onNavigate={closeMenu}>
            {t(`nav.${id}`)}
          </SectionLink>
        ))}
        <LanguageSwitch className={styles.langMenu} />
      </nav>
    </header>
  );
}
