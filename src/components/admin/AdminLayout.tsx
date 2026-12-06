import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import ringMark from '../../assets/brand/numen-ring-maroon.png';
import { useDocumentTitle } from '../../lib/useDocumentTitle';
import layout from '../site/layout.module.css';
import styles from './admin.module.css';

// The admin pages are English only, whatever language the site is set to; lang="en" tells
// screen readers so when the visitor has chosen Russian.
export function AdminLayout({ title, actions, children }: { title: string; actions?: ReactNode; children: ReactNode }) {
  useDocumentTitle(`${title} · Numen Analytics`);

  return (
    <div lang="en" className={styles.page}>
      <header className={styles.header}>
        <div className={`${layout.container} ${styles.bar}`}>
          <div className={styles.brandGroup}>
            <Link to="/" className={styles.brand} aria-label="Numen Analytics, back to the site">
              <img src={ringMark} alt="" width={40} height={40} className={styles.brandMark} />
              <span className={styles.wordmark}>NUMEN ANALYTICS</span>
            </Link>
            <span className={styles.area}>Admin</span>
          </div>
          {actions && <div className={styles.actions}>{actions}</div>}
        </div>
      </header>
      <main className={styles.main}>
        <div className={layout.container}>{children}</div>
      </main>
    </div>
  );
}
