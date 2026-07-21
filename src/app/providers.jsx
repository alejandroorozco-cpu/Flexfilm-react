import { AuthProvider } from '../core/auth/AuthContext.jsx';
import { NavProvider } from '../core/navigation/NavContext.jsx';
import { ToastProvider } from '../core/toast/ToastContext.jsx';
import { CacheStatusProvider } from '../core/cache/CacheStatusContext.jsx';
export default function Providers({ children }) {
  return (<AuthProvider><ToastProvider><CacheStatusProvider><NavProvider>{children}</NavProvider></CacheStatusProvider></ToastProvider></AuthProvider>);
}