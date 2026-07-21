import { createContext, useContext, useState, useCallback } from 'react';
const NavContext = createContext(null);
export function NavProvider({ children }) { const [view, setView] = useState('registro'); const switchView = useCallback((v) => setView(v), []); return <NavContext.Provider value={{ view, switchView }}>{children}</NavContext.Provider>; }
export const useNav = () => useContext(NavContext);