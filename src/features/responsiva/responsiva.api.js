import { api } from '../../core/api/client.js';
export const getData = () => api('getRespData');
export const procesar = (form) => api('procesarResponsiva', { form });
export const buscarFolio = (folio) => api('buscarFolioResp', { folio });
export const agregarCoResp = (data) => api('agregarCoRespTardio', data);