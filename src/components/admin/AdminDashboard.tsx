import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useArticles } from '../../contexts/ArticlesContext';
import type { Article } from '../../data/articles';
import { clearToken, deleteArticle, getToken } from '../../lib/api';
import { isDigest } from '../../lib/digests';
import { AdminLayout } from './AdminLayout';
import { ArticleForm } from './ArticleForm';
import { DigestForm } from './DigestForm';
import styles from './admin.module.css';

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

// The client only checks that a token exists; the API verifies it on every write. The
// check sits in this wrapper so the dashboard's hooks always run in the same order.
export function AdminDashboard() {
  if (!getToken()) return <Navigate to="/admin/login" replace />;
  return <Dashboard />;
}

function Dashboard() {
  const navigate = useNavigate();
  const { articles, loading, error: loadError, reload } = useArticles();
  // The item loaded into a form for editing: digests go to the digest form, the rest to the
  // article form. Each form keeps its own unsaved new draft meanwhile.
  const [editing, setEditing] = useState<Article | null>(null);
  const unsaved = useRef({ digest: false, article: false });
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

  // An expired or invalid token sends the editor back to sign in.
  const handleAuthFailure = useCallback(
    (message: string): boolean => {
      if (!/token|auth/i.test(message)) return false;
      clearToken();
      navigate('/admin/login', { replace: true });
      return true;
    },
    [navigate],
  );

  const handleSaved = useCallback(async () => {
    setEditing(null);
    await reload();
  }, [reload]);
  const cancelEdit = useCallback(() => setEditing(null), []);
  const digestDirty = useCallback((dirty: boolean) => {
    unsaved.current.digest = dirty;
  }, []);
  const articleDirty = useCallback((dirty: boolean) => {
    unsaved.current.article = dirty;
  }, []);

  function startEdit(article: Article) {
    const form = isDigest(article) ? 'digest' : 'article';
    if (unsaved.current[form] && !window.confirm(`The ${form} form has unsaved changes. Discard them and edit “${article.title}”?`)) {
      return;
    }
    setEditing(article);
  }

  function signOut() {
    clearToken();
    navigate('/admin/login', { replace: true });
  }

  async function handleDelete(id: number) {
    setDeleteError(null);
    setDeletingId(id);
    try {
      await deleteArticle(id);
      setConfirmDeleteId(null);
      if (editing?.id === id) setEditing(null);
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

  const digestCount = articles.filter(isDigest).length;
  const editingDigest = editing && isDigest(editing) ? editing : null;
  const editingArticle = editing && !isDigest(editing) ? editing : null;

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
            {plural(digestCount, 'daily digest')} and {plural(articles.length - digestCount, 'article')} published.
          </p>
        </div>
      </div>

      <DigestForm
        editing={editingDigest}
        onSaved={handleSaved}
        onCancelEdit={cancelEdit}
        onDirtyChange={digestDirty}
        onAuthFailure={handleAuthFailure}
      />

      <ArticleForm
        editing={editingArticle}
        onSaved={handleSaved}
        onCancelEdit={cancelEdit}
        onDirtyChange={articleDirty}
        onAuthFailure={handleAuthFailure}
      />

      <section className={styles.panel} aria-labelledby="published-title">
        <h2 id="published-title" ref={listHeading} tabIndex={-1} className={styles.h2}>
          Published
        </h2>
        {deleteError && (
          <p className={`${styles.error} ${styles.listMessage}`} role="alert">
            {deleteError}
          </p>
        )}
        {articles.length === 0 ? (
          <p className={`${styles.subtle} ${styles.listMessage}`}>
            {loading ? 'Loading…' : loadError ? `The articles could not be loaded: ${loadError}` : 'Nothing published yet.'}
          </p>
        ) : (
          <ul className={styles.articleList}>
            {articles.map((article) => {
              const confirming = confirmDeleteId === article.id;
              const deleting = deletingId === article.id;
              const beingEdited = editing?.id === article.id;
              return (
                <li key={article.id} className={styles.articleRow}>
                  <div className={styles.articleInfo}>
                    <p className={styles.articleTitle}>
                      <Link to={`/article/${article.id}`}>{article.title}</Link>
                    </p>
                    <p className={styles.articleMeta}>
                      #{article.id} · {article.type}
                      {isDigest(article) ? '' : ` · ${article.category}`} · {article.date} · {article.author}
                      {beingEdited && <strong className={styles.editingTag}> · Editing above</strong>}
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
                        <span className={styles.confirmText}>Delete this {isDigest(article) ? 'digest' : 'article'}?</span>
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
                      <>
                        <button
                          type="button"
                          className={styles.textButton}
                          onClick={() => startEdit(article)}
                          disabled={beingEdited}
                          aria-label={`Edit “${article.title}”`}
                        >
                          Edit
                        </button>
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
                      </>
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
