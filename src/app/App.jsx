import { useEffect, useState } from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import Providers from './providers.jsx';
import { useAuth } from '../core/auth/AuthContext.jsx';
import { useCacheStatus } from '../core/cache/CacheStatusContext.jsx';
import KeepAliveLayout from './KeepAliveLayout.jsx';
import LoginPage from '../features/auth/LoginPage.jsx';

function AuthedApp() {
  const { preloadAll } = useCacheStatus();
  useEffect(() => { const t = setTimeout(preloadAll, 800); return () => clearTimeout(t); }, [preloadAll]);
  return (
    <Routes>
      <Route path="/*" element={<KeepAliveLayout />} />
    </Routes>
  );
}
function Boot() {
  const { user, tryAutoLogin } = useAuth();
  const [checking, setChecking] = useState(true);
  useEffect(() => { tryAutoLogin().finally(() => setChecking(false)); }, [tryAutoLogin]);
  if (checking) return <div id="loginScreen"><div className="spinner-border text-light"></div></div>;
  return user ? <AuthedApp /> : <LoginPage />;
}
export default function App() {
  return (
    <Providers>
      <HashRouter>
        <Boot />
      </HashRouter>
    </Providers>
  );
}