import { useState, useEffect, Suspense } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Shell from '../layout/Shell.jsx';
import ErrorBoundary from '../shared/components/ErrorBoundary.jsx';
import { ROUTES, byPath } from './routes.jsx';

// Patrón "lazy-mount-once, hide thereafter":
// cada módulo se monta la 1ª vez que lo visitas (lazy) y NUNCA se desmonta,
// solo se oculta con CSS. Así su estado (tu PO, factura, fotos…) sobrevive al navegar.
export default function KeepAliveLayout() {
  const location = useLocation();
  const [visited, setVisited] = useState(() => { const p = byPath(location.pathname)?.path; return p ? [p] : []; });
  useEffect(() => { const p = byPath(location.pathname)?.path; if (p) setVisited(v => (v.includes(p) ? v : [...v, p])); }, [location.pathname]);
  const active = byPath(location.pathname)?.path || '/registro';
  const Search = byPath(location.pathname)?.Search || null;
  return (
    <Shell search={Search ? <Search /> : null}>
      {ROUTES.filter(r => visited.includes(r.path)).map(r => {
        const C = r.Component;
        return (
          <div key={r.path} className={`keepalive-view ${r.path === active ? 'is-active' : 'is-hidden'}`}>
            <ErrorBoundary>
              <Suspense fallback={<div className="text-center py-5"><div className="spinner-border text-primary"></div></div>}>
                <C />
              </Suspense>
            </ErrorBoundary>
          </div>
        );
      })}
      <Routes>
        {ROUTES.map(r => <Route key={r.path} path={r.path} element={null} />)}
        <Route path="*" element={<Navigate to="/registro" replace />} />
      </Routes>
    </Shell>
  );
}