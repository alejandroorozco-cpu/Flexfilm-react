import { createContext, useContext, useState, useCallback } from 'react';
import { api } from '../api/client.js';
import { CACHE_KEYS, CACHE_TTL_MS } from '../config/constants.js';
import { cacheSet, clearPOIndex, loadPOIndexFromSession, savePOIndexToSession } from './clientCache.js';
const CacheStatusContext = createContext(null);
const LABELS = { ok:'✓ Cache', loading:'⟳ …', stale:'! Desact.' };
const PREFIX = { Entradas:'Reg', Inv:'Inv', PO:'PO' };
export function CacheStatusProvider({ children }) {
  const [status, setStatus] = useState({ Entradas:'loading', Inv:'loading', PO:'loading' });
  const set = (m, s) => setStatus(prev => ({ ...prev, [m]: s }));
  const [users, setUsers] = useState([]);
  const preloadUsuarios = useCallback(async (force = false) => {
    if (!force) { try { const raw = localStorage.getItem(CACHE_KEYS.USERS); if (raw) { const o = JSON.parse(raw); if (Date.now()-o.ts < CACHE_TTL_MS) { setUsers(o.data); return o.data; } } } catch (e) {} }
    try { const res = await api('getElaboradoPorOpciones', {}); if (res?.success && res.opciones) { setUsers(res.opciones); cacheSet(CACHE_KEYS.USERS, res.opciones); return res.opciones; } } catch (e) {}
    return [];
  }, []);
  const preloadEntradas = useCallback(async () => { set('Entradas','loading'); try { const res = await api('getCacheEntradas', {}); if (res?.success && res.rows) { cacheSet(CACHE_KEYS.ENTRADAS, { headers:res.headers, rows:res.rows }); set('Entradas','ok'); } else set('Entradas','stale'); } catch (e) { set('Entradas','stale'); } }, []);
  const preloadInventario = useCallback(async () => { set('Inv','loading'); try { const res = await api('getCacheInventario', {}); if (res?.success && res.rows) { cacheSet(CACHE_KEYS.INV, { rows:res.rows }); set('Inv','ok'); } else set('Inv','stale'); } catch (e) { set('Inv','stale'); } }, []);
  const preloadPOIndex = useCallback(async (force = false) => { if (!force && loadPOIndexFromSession()) { set('PO','ok'); return; } set('PO','loading'); try { const res = await api('getCachePOIndex', {}); if (res?.success && res.rows?.length > 0) { savePOIndexToSession({ headers:res.headers, rows:res.rows, ts:Date.now() }); set('PO','ok'); } else set('PO','stale'); } catch (e) { set('PO','stale'); } }, []);
  const preloadAll = useCallback(async () => { await preloadUsuarios(); await Promise.all([preloadEntradas(), preloadInventario(), preloadPOIndex()]); }, [preloadUsuarios, preloadEntradas, preloadInventario, preloadPOIndex]);
  const forceRefresh = useCallback(async () => { clearPOIndex(); await preloadUsuarios(true); await Promise.all([preloadEntradas(), preloadInventario(), preloadPOIndex(true)]); }, [preloadUsuarios, preloadEntradas, preloadInventario, preloadPOIndex]);
  const value = { status, users, setUsers, label:(m)=>`${PREFIX[m]||m}: ${LABELS[status[m]]||status[m]}`, preloadAll, forceRefresh, preloadEntradas, preloadInventario, preloadPOIndex, preloadUsuarios };
  return <CacheStatusContext.Provider value={value}>{children}</CacheStatusContext.Provider>;
}
export const useCacheStatus = () => useContext(CacheStatusContext);