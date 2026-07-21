import { createContext, useContext, useState, useCallback } from 'react';
import { api } from '../api/client.js';
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const login = useCallback(async (email) => { const res = await api('verifyUser', { email }); if (res?.authorized) { setUser(res); localStorage.setItem('flexErp_email', res.email); return res; } throw new Error(res?.message || 'Correo no autorizado.'); }, []);
  const logout = useCallback(() => { setUser(null); localStorage.removeItem('flexErp_email'); }, []);
  const tryAutoLogin = useCallback(async () => { const saved = localStorage.getItem('flexErp_email'); if (!saved) return null; try { const res = await api('verifyUser', { email: saved }); if (res?.authorized) { setUser(res); return res; } localStorage.removeItem('flexErp_email'); return null; } catch (e) { return null; } }, []);
  return <AuthContext.Provider value={{ user, login, logout, tryAutoLogin }}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);