export const MESES = ['ENE','FEB','MAR','ABR','MAY','JUN','JUL','AGO','SEP','OCT','NOV','DIC'];
export function fmtLabelDate(raw) {
  if (!raw) return new Date().toLocaleDateString('es-MX');
  let d;
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) { const [y,m,dd] = raw.split('-'); d = new Date(parseInt(y), parseInt(m)-1, parseInt(dd)); }
  else if (/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})/.test(raw)) { const p = raw.split(/[/-]/); d = new Date(parseInt(p[2]), parseInt(p[1])-1, parseInt(p[0])); }
  else d = new Date(raw);
  if (isNaN(d.getTime())) return raw;
  return `${String(d.getDate()).padStart(2,'0')}/${MESES[d.getMonth()]}/${d.getFullYear()}`;
}
export const todayISO = () => new Date().toISOString().split('T')[0];
export const upper = (v) => (v || '').toString().toUpperCase();