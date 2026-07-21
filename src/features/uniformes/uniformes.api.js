import { api } from '../../core/api/client.js';
export const getEmpleado = (numEmpleado) => api('getEmpleadoData', { numEmpleado });
export const registrar = (datos) => api('registrarConformidad', { datos });