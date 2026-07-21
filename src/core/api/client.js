import { GAS_URL } from '../config/constants.js';
export async function api(action, payload = {}) {
  payload.action = action;
  try {
    const response = await fetch(GAS_URL, { method: 'POST', redirect: 'follow', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload) });
    if (!response.ok) throw new Error('HTTP ' + response.status);
    const text = await response.text();
    try { return JSON.parse(text); } catch (e) { throw new Error('Respuesta inválida del servidor'); }
  } catch (error) { console.error('Error API [' + action + ']:', error); throw error; }
}