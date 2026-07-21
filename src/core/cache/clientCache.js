import { CACHE_TTL_MS, CACHE_KEYS } from '../config/constants.js';
export function cacheSet(key, data) { try { localStorage.setItem(key, JSON.stringify({ ts: Date.now(), data })); } catch (e) {} }
export function cacheGet(key) { try { const raw = localStorage.getItem(key); if (!raw) return null; const obj = JSON.parse(raw); if (Date.now() - obj.ts > CACHE_TTL_MS) { localStorage.removeItem(key); return null; } return obj.data; } catch (e) { return null; } }
export function cacheClear(key) { try { localStorage.removeItem(key); } catch (e) {} }
let _poIndexData = null, _poCacheIdx = null, _poCacheKey = null;
export function setPOIndex(data) { _poIndexData = data; _poCacheIdx = null; _poCacheKey = null; }
export function clearPOIndex() { _poIndexData = null; _poCacheIdx = null; _poCacheKey = null; try { sessionStorage.removeItem('ffErp_poIndexSession'); } catch (e) {} }
export function loadPOIndexFromSession() { try { const raw = sessionStorage.getItem('ffErp_poIndexSession'); if (raw) { const p = JSON.parse(raw); if (p?.rows?.length > 0) { _poIndexData = p; _poCacheIdx = null; _poCacheKey = null; return true; } } } catch (e) {} return false; }
export function savePOIndexToSession(data) { _poIndexData = data; _poCacheIdx = null; _poCacheKey = null; try { sessionStorage.setItem('ffErp_poIndexSession', JSON.stringify(data)); } catch (e) {} }
function buildPOCacheIndex(poData) { if (!poData?.headers?.length) return null; const h = poData.headers.map(x => x?.toString().trim().toUpperCase()); return { PR:h.indexOf('REQ_CANCELL'), USER:h.indexOf('REQUESTOR'), CODE:h.indexOf('ITEM_CODE'), DESC:h.indexOf('DESCRIPTION'), PO:h.indexOf('PO_NUMBER'), BUYER:h.indexOf('BUYER_NAME'), VENDOR:h.indexOf('VENDOR_NAME'), QTY:h.indexOf('QUANTITY'), UOM:h.indexOf('PO_UNITS'), CURR:h.indexOf('POCURR_CODE'), PRICE:h.indexOf('UNIT_PRICE'), ORG:h.indexOf('ORG_CODE') }; }
export function buscarPOEnCache(poNumber, elaboradoPorOpciones = []) {
  if (!_poIndexData?.rows?.length) return null;
  if (_poCacheKey !== _poIndexData.ts) { _poCacheIdx = buildPOCacheIndex(_poIndexData); _poCacheKey = _poIndexData.ts; }
  if (!_poCacheIdx) return null;
  const iC = _poCacheIdx; const poClean = poNumber.trim().toUpperCase();
  const matches = _poIndexData.rows.filter(r => r[iC.PO]?.toString().toUpperCase().trim() === poClean);
  if (!matches.length) return null;
  const seen = new Set(); const items = [];
  matches.forEach(r => { const k = `${r[iC.PR]}||${r[iC.CODE]}`; if (!seen.has(k)) { seen.add(k); items.push({ pr:r[iC.PR]?.toString()||'', user:r[iC.USER]?.toString()||'', code:r[iC.CODE]?.toString()||'', description:r[iC.DESC]?.toString()||'', qty:Number(r[iC.QTY])||0, originalQty:Number(r[iC.QTY])||0, uom:r[iC.UOM]?.toString()||'', unitPrice:Number(r[iC.PRICE])||0, currency:r[iC.CURR]?.toString()||'MXN', buyer:r[iC.BUYER]?.toString()||'', buyerAsignado:r[iC.BUYER]?.toString()||'', supplier:r[iC.VENDOR]?.toString()||'', po:r[iC.PO]?.toString()||poClean }); } });
  if (!items.length) return null;
  return { success:true, items, buyer:items[0]?.buyerAsignado||items[0]?.buyer||'', supplier:items[0]?.supplier||'', currency:items[0]?.currency||'MXN', elaboradoPorOpciones:elaboradoPorOpciones.length?elaboradoPorOpciones:[], fromCache:true };
}
export function buscarGINPOEnCache(poNumber) { const r = buscarPOEnCache(poNumber); if (!r) return null; return { success:true, items:r.items.map(it => ({ ITEM_CODE:it.code, DESCRIPTION:it.description, QUANTITY:it.qty, REQ_CANCELL:it.pr, VENDOR_NAME:it.supplier, ORG_CODE:'', BUYER_NAME:it.buyer })), vendorName:r.supplier, orgCode:'', buyerName:r.buyer, fromCache:true }; }
export function buscarUbicacionPorCodigo(codigo) {
  if (!codigo) return null; const codeUp = codigo.toString().toUpperCase().trim();
  try { const cacheE = cacheGet(CACHE_KEYS.ENTRADAS); if (cacheE?.rows) { const m = cacheE.rows.filter(r => r[6]?.toString().toUpperCase().trim() === codeUp && r[14]?.toString().trim() !== ''); if (m.length > 0) return m[m.length-1][14].toString().trim(); } } catch (e) {}
  try { const cacheI = cacheGet(CACHE_KEYS.INV); if (cacheI?.rows) { const m = cacheI.rows.find(r => r[0]?.toString().toUpperCase().trim() === codeUp && r[4]?.toString().trim() !== ''); if (m) return m[4].toString().trim(); } } catch (e) {}
  return null;
}
export function buscarEnCacheEntradas(termino, colIndex) { const cacheE = cacheGet(CACHE_KEYS.ENTRADAS); if (!cacheE?.rows) return null; const term = termino.toString().toLowerCase().trim(); const col = parseInt(colIndex, 10); const rows = cacheE.rows.filter(row => row.length > col && row[col]?.toString().toLowerCase().trim().includes(term)); return { headers:cacheE.headers, rows, fromCache:true }; }
export function buscarEnCacheInventario(searchTerm) { const cacheI = cacheGet(CACHE_KEYS.INV); if (!cacheI?.rows) return null; const terms = searchTerm.toUpperCase().split(/[\s,]+/).filter(t => t.length > 0); return cacheI.rows.filter(item => { const code = item[0]?.toString().toUpperCase()||''; const loc = item[4]?.toString().toUpperCase()||''; const desc = item[1]?.toString().toUpperCase()||''; return terms.some(t => code.includes(t)||loc.includes(t)||desc.includes(t)); }); }
export function updateEntradasCacheLocal(entryId, cambios) { const raw = localStorage.getItem(CACHE_KEYS.ENTRADAS); if (!raw) return; try { const obj = JSON.parse(raw); if (obj?.data?.rows) { const row = obj.data.rows.find(r => r[18] === entryId); if (row) { if (cambios.gateEntry!==undefined) row[10]=(cambios.gateEntry||'').toUpperCase(); if (cambios.gin!==undefined) row[11]=(cambios.gin||'').toUpperCase(); if (cambios.ubicacion!==undefined) row[14]=(cambios.ubicacion||'').toUpperCase(); if (cambios.comentarios!==undefined) row[15]=(cambios.comentarios||'').toUpperCase(); if (cambios.elaboradoPor!==undefined) row[16]=cambios.elaboradoPor; localStorage.setItem(CACHE_KEYS.ENTRADAS, JSON.stringify(obj)); } } } catch (e) {} }
export function deleteEntradasCacheLocal(entryId) { const raw = localStorage.getItem(CACHE_KEYS.ENTRADAS); if (!raw) return; try { const obj = JSON.parse(raw); if (obj?.data?.rows) { obj.data.rows = obj.data.rows.filter(r => r[18] !== entryId); localStorage.setItem(CACHE_KEYS.ENTRADAS, JSON.stringify(obj)); } } catch (e) {} }
export function updateInvCacheLocal(rowIndex, newQty) { const raw = localStorage.getItem(CACHE_KEYS.INV); if (!raw) return; try { const obj = JSON.parse(raw); if (obj?.data?.rows) { const row = obj.data.rows.find(r => r[9] === rowIndex); if (row) { row[6] = newQty; localStorage.setItem(CACHE_KEYS.INV, JSON.stringify(obj)); } } } catch (e) {} }