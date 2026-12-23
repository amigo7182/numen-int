import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useArticles } from '../../contexts/ArticlesContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { consumeScrolledInPage, scrollToSection } from '../../lib/sections';
import { useDocumentTitle } from '../../lib/useDocumentTitle';
import { PodcastSection } from '../PodcastSection';
import { SiteFooter } from '../site/SiteFooter';
import { SiteHeader } from '../site/SiteHeader';
import layout from '../site/layout.module.css';
import { Analysis } from './Analysis';
import { CentralAsia } from './CentralAsia';
import { DigestSection } from './DigestSection';
import { Hero } from './Hero';
import { Mission } from './Mission';
import { Risks } from './Risks';
import { Team } from './Team';
import { WhatWeDo } from './WhatWeDo';

// Opens the page at the section named in "#/?section=…" (a link from another page, a shared
// URL, or a reload). Waits for the article list and the fonts, which both move the sections.
function useSectionFromUrl() {
  const [params] = useSearchParams();
  const section = params.get('section');
  const { loading } = useArticles();

  useEffect(() => {
    if (!section || consumeScrolledInPage(section) || loading) return;
    let cancelled = false;
    document.fonts.ready.then(() => {
      if (!cancelled) requestAnimationFrame(() => scrollToSection(section, { instant: true }));
    });
    return () => {
      cancelled = true;
    };
  }, [section, loading]);
}

export function HomePage() {
  const { t } = useLanguage();
  useDocumentTitle(t('meta.siteTitle'));
  useSectionFromUrl();

  return (
    <div id="top" className={layout.site}>
      <SiteHeader />
      <main>
        <Hero />
        <WhatWeDo />
        <DigestSection />
        <CentralAsia />
        <Risks />
        <Analysis />
        <PodcastSection />
        <Team />
        <Mission />
      </main>
      <SiteFooter />
    </div>
  );
}
