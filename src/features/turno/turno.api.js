import { api } from '../../core/api/client.js';
export const getResponsables = () => api('getTurnoResponsables');
export const guardar = (payload) => api('guardarCambioTurno', payload);