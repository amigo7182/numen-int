import { type ChangeEvent, type FormEvent, useEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useArticles } from '../../contexts/ArticlesContext';
import { categories } from '../../data/articles';
import { clearToken, createArticle, deleteArticle, getToken, type NewArticle } from '../../lib/api';
import { AdminLayout } from './AdminLayout';
import styles from './admin.module.css';

const PRIORITIES = ['high', 'medium', 'low'];
const TYPES = ['Article', 'Daily Digest'];
const CATEGORIES = categories.filter((c) => c !== 'All');

// Today in the editor's own time zone (toISOString would give the UTC date).
function todayIso() {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

interface FormState {
  type: string;
  title: string;
  excerpt: string;
  date: string;
  readTime: string;
  category: string;
  priority: string;
  author: string;
  tags: string;
  content: string;
}

const emptyForm = (): FormState => ({
  type: 'Article',
  title: '',
  excerpt: '',
  date: todayIso(),
  readTime: '5 min read',
  category: 'Geopolitics',
  priority: 'medium',
  author: '',
  tags: '',
  content: '',
});

// The client only checks that a token exists; the API verifies it on every write. The
// check sits in this wrapper so the dashboard's hooks always run in the same order.
export function AdminDashboard() {
  if (!getToken()) return <Navigate to="/admin/login" replace />;
  return <Dashboard />;
}

function Dashboard() {
  const navigate = useNavigate();
  const { articles, loading, error: loadError, reload } = useArticles();
  const [form, setForm] = useState<FormState>(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [published, setPublished] = useState<{ id: number; title: string } | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const listHeading = useRef<HTMLHeadingElement>(null);
  const cancelDeleteButton = useRef<HTMLButtonElement>(null);
  const returnFocusTo = useRef<number | null>(null);

  // Keyboard focus follows the inline confirmation: onto "Cancel" (the safe choice) when it
  // opens, and back to the row's Delete button when it is cancelled.
  useEffect(() => {
    if (confirmDeleteId !== null) {
      cancelDeleteButton.current?.focus();
    } else if (returnFocusTo.current !== null) {
      document.querySelector<HTMLButtonElement>(`[data-delete-id="${returnFocusTo.current}"]`)?.focus();
      returnFocusTo.current = null;
    }
  }, [confirmDeleteId]);

  function cancelDelete(id: number) {
    returnFocusTo.current = id;
    setConfirmDeleteId(null);
  }

  const update =
    (field: keyof FormState) => (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setForm((current) => ({ ...current, [field]: event.target.value }));

  // An expired or invalid token sends the editor back to sign in.
  function handleAuthFailure(message: string): boolean {
    if (!/token|auth/i.test(message)) return false;
    clearToken();
    navigate('/admin/login', { replace: true });
    return true;
  }

  function signOut() {
    clearToken();
    navigate('/admin/login', { replace: true });
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setPublished(null);
    setSubmitting(true);
    try {
      const payload: NewArticle = {
        type: form.type,
        title: form.title.trim(),
        excerpt: form.excerpt.trim(),
        date: form.date,
        readTime: form.readTime.trim(),
        category: form.category,
        priority: form.priority,
        author: form.author.trim(),
        tags: form.tags
          .split(',')
          .map((tag) => tag.trim())
          .filter(Boolean),
        content: form.content,
      };
      const created = await createArticle(payload);
      setPublished({ id: created.id, title: created.title });
      setForm(emptyForm());
      await reload();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to publish the article';
      if (!handleAuthFailure(message)) setError(message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: number) {
    setDeleteError(null);
    setDeletingId(id);
    try {
      await deleteArticle(id);
      setConfirmDeleteId(null);
      await reload();
      // The row is gone; put focus somewhere sensible instead of the page body.
      listHeading.current?.focus();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to delete the article';
      if (!handleAuthFailure(message)) setDeleteError(message);
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <AdminLayout
      title="Dashboard"
      actions={
        <>
          <Link to="/" className={styles.textLink}>
            View site
          </Link>
          <button type="button" className={styles.secondary} onClick={signOut}>
            Sign out
          </button>
        </>
      }
    >
      <div className={styles.dashHead}>
        <div>
          <h1 className={styles.h1}>Dashboard</h1>
          <p className={styles.subtle}>
            {articles.length} article{articles.length === 1 ? '' : 's'} published.
          </p>
        </div>
      </div>

      <section className={styles.panel} aria-labelledby="new-article-title">
        <h2 id="new-article-title" className={styles.h2}>
          New article
        </h2>
        <form className={styles.formGrid} onSubmit={handleSubmit}>
          <div className={`${styles.field} ${styles.wide}`}>
            <label htmlFor="article-title" className={styles.label}>
              Title
            </label>
            <input id="article-title" className={styles.input} value={form.title} onChange={update('title')} required />
          </div>

          <div className={`${styles.field} ${styles.wide}`}>
            <label htmlFor="article-excerpt" className={styles.label}>
              Excerpt
            </label>
            <textarea
              id="article-excerpt"
              className={styles.input}
              rows={2}
              value={form.excerpt}
              onChange={update('excerpt')}
              aria-describedby="article-excerpt-hint"
              required
            />
            <p id="article-excerpt-hint" className={styles.hint}>
              A short summary of the article.
            </p>
          </div>

          <div className={styles.field}>
            <label htmlFor="article-type" className={styles.label}>
              Type
            </label>
            <select id="article-type" className={styles.input} value={form.type} onChange={update('type')}>
              {TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.field}>
            <label htmlFor="article-category" className={styles.label}>
              Category
            </label>
            <select id="article-category" className={styles.input} value={form.category} onChange={update('category')}>
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.field}>
            <label htmlFor="article-date" className={styles.label}>
              Date
            </label>
            <input
              id="article-date"
              type="date"
              className={styles.input}
              value={form.date}
              onChange={update('date')}
              required
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="article-read-time" className={styles.label}>
              Read time
            </label>
            <input
              id="article-read-time"
              className={styles.input}
              value={form.readTime}
              onChange={update('readTime')}
              aria-describedby="article-read-time-hint"
              required
            />
            <p id="article-read-time-hint" className={styles.hint}>
              For example “5 min read”. The Russian site shows the minutes in Russian.
            </p>
          </div>

          <div className={styles.field}>
            <label htmlFor="article-author" className={styles.label}>
              Author
            </label>
            <input
              id="article-author"
              className={styles.input}
              value={form.author}
              onChange={update('author')}
              autoComplete="name"
              required
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="article-priority" className={styles.label}>
              Priority
            </label>
            <select id="article-priority" className={styles.input} value={form.priority} onChange={update('priority')}>
              {PRIORITIES.map((priority) => (
                <option key={priority} value={priority}>
                  {priority.charAt(0).toUpperCase() + priority.slice(1)}
                </option>
              ))}
            </select>
          </div>

          <div className={`${styles.field} ${styles.wide}`}>
            <label htmlFor="article-tags" className={styles.label}>
              Tags
            </label>
            <input
              id="article-tags"
              className={styles.input}
              value={form.tags}
              onChange={update('tags')}
              aria-describedby="article-tags-hint"
            />
            <p id="article-tags-hint" className={styles.hint}>
              Separate tags with commas, for example “Central Asia, Energy”.
            </p>
          </div>

          <div className={`${styles.field} ${styles.wide}`}>
            <label htmlFor="article-content" className={styles.label}>
              Content
            </label>
            <textarea
              id="article-content"
              className={`${styles.input} ${styles.mono}`}
              rows={16}
              value={form.content}
              onChange={update('content')}
              aria-describedby="article-content-hint"
              required
            />
            <p id="article-content-hint" className={styles.hint}>
              Markdown. Use ## for section headings; the title above is shown as the article’s heading.
            </p>
          </div>

          <div className={styles.formFooter}>
            <div aria-live="polite">
              {error && (
                <p className={styles.error} role="alert">
                  {error}
                </p>
              )}
              {published && (
                <p className={styles.success}>
                  Published “{published.title}”.{' '}
                  <Link to={`/article/${published.id}`} className={styles.inlineLink}>
                    View article
                  </Link>
                </p>
              )}
            </div>
            <button type="submit" className={styles.primary} disabled={submitting}>
              {submitting ? 'Publishing…' : 'Publish article'}
            </button>
          </div>
        </form>
      </section>

      <section className={styles.panel} aria-labelledby="published-title">
        <h2 id="published-title" ref={listHeading} tabIndex={-1} className={styles.h2}>
          Published articles
        </h2>
        {deleteError && (
          <p className={`${styles.error} ${styles.listMessage}`} role="alert">
            {deleteError}
          </p>
        )}
        {articles.length === 0 ? (
          <p className={`${styles.subtle} ${styles.listMessage}`}>
            {loading ? 'Loading…' : loadError ? `The articles could not be loaded: ${loadError}` : 'No articles yet.'}
          </p>
        ) : (
          <ul className={styles.articleList}>
            {articles.map((article) => {
              const confirming = confirmDeleteId === article.id;
              const deleting = deletingId === article.id;
              return (
                <li key={article.id} className={styles.articleRow}>
                  <div className={styles.articleInfo}>
                    <p className={styles.articleTitle}>
                      <Link to={`/article/${article.id}`}>{article.title}</Link>
                    </p>
                    <p className={styles.articleMeta}>
                      #{article.id} · {article.type} · {article.category} · {article.date} · {article.author}
                    </p>
                  </div>
                  <div
                    className={styles.rowActions}
                    onKeyDown={(event) => {
                      if (confirming && !deleting && event.key === 'Escape') cancelDelete(article.id);
                    }}
                  >
                    {confirming ? (
                      <>
                        <span className={styles.confirmText}>Delete this article?</span>
                        <button
                          type="button"
                          className={styles.danger}
                          onClick={() => handleDelete(article.id)}
                          disabled={deleting}
                        >
                          {deleting ? 'Deleting…' : 'Yes, delete'}
                        </button>
                        <button
                          ref={cancelDeleteButton}
                          type="button"
                          className={styles.textButton}
                          onClick={() => cancelDelete(article.id)}
                          disabled={deleting}
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        className={styles.textButton}
                        data-delete-id={article.id}
                        onClick={() => {
                          setDeleteError(null);
                          setConfirmDeleteId(article.id);
                        }}
                        aria-label={`Delete “${article.title}”`}
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </AdminLayout>
  );
}
