import { lazy, Suspense } from 'react';
import { HashRouter as Router, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { HomePage } from './components/home/HomePage';
import { ScrollManager } from './components/site/ScrollManager';
import { ArticlesProvider } from './contexts/ArticlesContext';
import { LanguageProvider } from './contexts/LanguageContext';
import { HOME_SECTIONS } from './lib/sections';

// The article and admin pages load on demand, so the homepage doesn't download the
// Markdown renderer or the admin forms.
const ArticlePage = lazy(() => import('./components/article/ArticlePage').then((m) => ({ default: m.ArticlePage })));
const DigestArchive = lazy(() =>
  import('./components/digest/DigestArchive').then((m) => ({ default: m.DigestArchive })),
);
const AdminLogin = lazy(() => import('./components/admin/AdminLogin').then((m) => ({ default: m.AdminLogin })));
const AdminDashboard = lazy(() =>
  import('./components/admin/AdminDashboard').then((m) => ({ default: m.AdminDashboard })),
);

// Unknown paths go home instead of a blank page. A bare in-page link such as "#analysis"
// arrives here as the path "/analysis", so known section names open that section.
function FallbackRedirect() {
  const { pathname } = useLocation();
  const section = pathname.replace(/^\/+|\/+$/g, '');
  const target = HOME_SECTIONS.includes(section) ? { pathname: '/', search: `?section=${section}` } : '/';
  return <Navigate to={target} replace />;
}

export default function App() {
  return (
    <LanguageProvider>
      <ArticlesProvider>
        <Router>
          <ScrollManager />
          <Suspense fallback={null}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/article/:id" element={<ArticlePage />} />
              <Route path="/digests" element={<DigestArchive />} />
              <Route path="/admin" element={<AdminLogin />} />
              <Route path="/admin/login" element={<AdminLogin />} />
              <Route path="/admin/dashboard" element={<AdminDashboard />} />
              <Route path="*" element={<FallbackRedirect />} />
            </Routes>
          </Suspense>
        </Router>
      </ArticlesProvider>
    </LanguageProvider>
  );
}
