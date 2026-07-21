import { api } from '../../core/api/client.js';
import { buscarPOEnCache } from '../../core/cache/clientCache.js';
export async function fetchPO(poNumber, elaboradoPorOpciones) { const local = buscarPOEnCache(poNumber, elaboradoPorOpciones); if (local) return { ...local, fromCache:true }; const res = await api('getDataByPO', { poNumber }); if (!res.items?.length) throw new Error('PO no encontrada'); return res; }
export async function saveEntrada(rows, poNumber, buyer, supplier) { return api('passDataToSheet', { selectedRows:rows, poNumber, buyer, supplier }); }
export async function fetchElaboradoPor() { const r = await api('getElaboradoPorOpciones', {}); return r?.opciones || []; }