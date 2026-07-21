import { api } from '../../core/api/client.js';
import { buscarEnCacheEntradas } from '../../core/cache/clientCache.js';
export const consultar = async (termino, colIndex) => { const local = buscarEnCacheEntradas(termino, colIndex); const server = api('consultarRegistros', { termino, colIndex }); return { local, server }; };
export const actualizar = (entryId, cambios, imageBase64) => api('actualizarRegistro', { entryId, cambios, imageBase64 });
export const eliminar = (entryId) => api('eliminarRegistro', { entryId });