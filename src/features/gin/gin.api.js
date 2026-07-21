import { api } from '../../core/api/client.js';
import { buscarGINPOEnCache } from '../../core/cache/clientCache.js';
export const initialData = () => api('getGINInitialData', {});
export const searchPO = async (poNumber) => { const local = buscarGINPOEnCache(poNumber); if (local) return local; return api('searchGINPO', { poNumber }); };
export const submit = (formData, facturaFiles, materialFiles) => api('processCompleteForm', { formData, facturaFiles, materialFiles });