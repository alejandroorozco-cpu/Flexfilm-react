import { useEffect, useState, Suspense, useMemo } from 'react';
import Providers from './providers.jsx';
import { useAuth } from '../core/auth/AuthContext.jsx';
import { useNav } from '../core/navigation/NavContext.jsx';
import { useCacheStatus } from '../core/cache/CacheStatusContext.jsx';
import { VIEW_MAP } from './viewMap.jsx';
import Shell from '../layout/Shell.jsx';
import LoginPage from '../features/auth/LoginPage.jsx';
function AuthedApp() {
  const { view } = useNav();
  const { preloadAll } = useCacheStatus();
  const [search, setSearch] = useState(null);
  useEffect(() => { const t = setTimeout(preloadAll, 800); return () => clearTimeout(t); }, [preloadAll]);
  const Page = useMemo(() => VIEW_MAP[view], [view]);
  return (<Shell search={search}><Suspense fallback={<div className="text-center py-5"><div className="spinner-border text-primary"></div></div>}><Page registerSearch={setSearch} /></Suspense></Shell>);
}
function Boot() {
  const { user, tryAutoLogin } = useAuth();
  const [checking, setChecking] = useState(true);
  useEffect(() => { tryAutoLogin().finally(() => setChecking(false)); }, [tryAutoLogin]);
  if (checking) return <div id="loginScreen"><div className="spinner-border text-light"></div></div>;
  return user ? <AuthedApp /> : <LoginPage />;
}
export default function App() { return <Providers><Boot /></Providers>; }