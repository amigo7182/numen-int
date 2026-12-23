import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import ReactMarkdown, { type Components } from 'react-markdown';
import { useLanguage } from '../../contexts/LanguageContext';
import type { Article } from '../../data/articles';
import { fetchArticle } from '../../lib/api';
import { isDigest } from '../../lib/digests';
import { formatLongDate, localizeReadTime } from '../../lib/format';
import { dataLabel } from '../../lib/labels';
import { withoutLeadingTitle } from '../../lib/markdown';
import { useDocumentTitle } from '../../lib/useDocumentTitle';
import { SectionLink } from '../site/SectionLink';
import { SiteFooter } from '../site/SiteFooter';
import { SiteHeader } from '../site/SiteHeader';
import layout from '../site/layout.module.css';
import styles from './ArticlePage.module.css';

type LoadState =
  | { status: 'loading' }
  | { status: 'ready'; article: Article }
  | { status: 'missing' }
  | { status: 'failed' };

// The page's h1 is the article's title, and the body's own "# Title" line is removed (below).
// Articles use ## for sections and ### below that, so those keep their level; any other #
// heading becomes an h2, keeping a single h1 on the page.
const MARKDOWN_COMPONENTS: Components = {
  h1: ({ children }) => <h2>{children}</h2>,
};

export function ArticlePage() {
  const { id } = useParams<{ id: string }>();
  const { t } = useLanguage();
  const [state, setState] = useState<LoadState>({ status: 'loading' });

  useEffect(() => {
    const articleId = Number(id);
    if (!Number.isInteger(articleId) || articleId <= 0) {
      setState({ status: 'missing' });
      return;
    }
    let cancelled = false;
    setState({ status: 'loading' });
    fetchArticle(articleId)
      .then((article) => {
        if (!cancelled) setState({ status: 'ready', article });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const missing = err instanceof Error && /not found|404/i.test(err.message);
        setState({ status: missing ? 'missing' : 'failed' });
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  useDocumentTitle(
    state.status === 'ready' ? `${state.article.title} · ${t('meta.siteTitle')}` : t('meta.siteTitle'),
  );

  // Digests aren't listed in Analysis, so a digest's back link returns to the digest section.
  const digest = state.status === 'ready' && isDigest(state.article);

  return (
    <div className={layout.site}>
      <SiteHeader />
      <main className={styles.main}>
        <div className={layout.container}>
          <div className={styles.column}>
            <p className={styles.back}>
              <SectionLink section={digest ? 'digest' : 'analysis'} className={styles.backLink}>
                <span aria-hidden="true">← </span>
                {t(digest ? 'home.digest.back' : 'article.backButton')}
              </SectionLink>
            </p>
            {state.status === 'ready' ? (
              <ArticleView article={state.article} />
            ) : (
              <p className={styles.status} role={state.status === 'loading' ? 'status' : undefined}>
                {state.status === 'loading'
                  ? t('article.loading')
                  : state.status === 'missing'
                    ? t('article.notFound')
                    : t('article.loadError')}
              </p>
            )}
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

function ArticleView({ article }: { article: Article }) {
  const { t, language } = useLanguage();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2500);
    return () => window.clearTimeout(timer);
  }, [copied]);

  // The system share sheet where there is one (phones); otherwise copy the link.
  async function share() {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: article.title, url });
      } else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
      }
    } catch {
      // The visitor dismissed the share sheet, or the clipboard is unavailable.
    }
  }

  const digest = isDigest(article);

  return (
    <article className={styles.article} aria-labelledby="article-title">
      <p className={styles.kicker}>
        <span>{dataLabel(t, 'types', article.type)}</span>
        {/* A digest's category is always "Digest", which would only repeat its type. */}
        {!digest && <span>{dataLabel(t, 'categories', article.category)}</span>}
      </p>
      <h1 id="article-title" className={styles.title}>
        {article.title}
      </h1>
      <p className={styles.meta}>
        <span>{article.author}</span>
        <time dateTime={article.date}>{formatLongDate(article.date, language)}</time>
        <span>{localizeReadTime(article.readTime, t('labels.readTime'))}</span>
      </p>

      <div className={styles.body}>
        <ReactMarkdown components={MARKDOWN_COMPONENTS}>{withoutLeadingTitle(article.content)}</ReactMarkdown>
      </div>

      <div className={styles.footer}>
        {article.tags.length > 0 && (
          <p className={styles.tags}>
            <span className={styles.tagsLabel}>{t('article.tags')}</span>
            {article.tags.map((tag) => (
              <span key={tag}>#{tag}</span>
            ))}
          </p>
        )}
        <p className={styles.share}>
          <button type="button" className={styles.shareButton} onClick={share}>
            {t('article.share')}
          </button>
          <span role="status" className={styles.copied}>
            {copied ? t('article.linkCopied') : ''}
          </span>
        </p>
      </div>

      <aside className={styles.more} aria-labelledby="more-title">
        <h2 id="more-title" className={styles.moreTitle}>
          {t('article.moreTitle')}
        </h2>
        <p className={styles.moreText}>{t('article.moreDescription')}</p>
        {digest ? (
          <Link to="/digests" className={layout.button}>
            {t('home.digest.all')}
          </Link>
        ) : (
          <SectionLink section="analysis" className={layout.button}>
            {t('article.viewAll')}
          </SectionLink>
        )}
      </aside>
    </article>
  );
}
