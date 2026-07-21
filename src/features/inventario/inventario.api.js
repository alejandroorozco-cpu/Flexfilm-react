import { api } from '../../core/api/client.js';
import { buscarEnCacheInventario } from '../../core/cache/clientCache.js';
export const search = async (term, email) => { const local = buscarEnCacheInventario(term); const server = api('searchInventory', { searchTerm:term, userEmail:email }); return { local, server }; };
export const reorder = (email) => api('getReorderItems', { userEmail:email });
export const saveChanges = (updates, email) => api('saveInventoryChanges', { updates, userEmail:email });
export const transfer = (data, email) => api('registerTransfer', { data, email });
export const manualFinding = (data, email) => api('addManualFinding', { data, email });
export const logs = (type, email) => api('getInventoryLogs', { type, email });
export const sync = () => api('ejecutarSincronizacion', {});