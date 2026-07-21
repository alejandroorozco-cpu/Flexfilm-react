import { useEffect, useMemo, useRef, useState } from 'react';
import { CardBox, SectionTitle, CountBadge, LoadButton, Modal, useToast } from '../../shared/components/ui.jsx';
import { useCacheStatus } from '../../core/cache/CacheStatusContext.jsx';
import { compressImage } from '../../shared/utils/image.js';
import { upper, todayISO } from '../../shared/utils/format.js';
import { buildLabelPDFs, openBase64PDF } from '../../shared/utils/pdf/labels.js';
import { buscarUbicacionPorCodigo } from '../../core/cache/clientCache.js';
import { fetchPO, saveEntrada, fetchElaboradoPor } from './entradas.api.js';
import EntradaCard from './components/EntradaCard.jsx';
export default function EntradasPage({ registerSearch }) {
  const toast = useToast();
  const { users, setUsers, preloadEntradas } = useCacheStatus();
  const [po, setPo] = useState(''); const [factura, setFactura] = useState(''); const [fechaFactura, setFechaFactura] = useState(todayISO());
  const [gateEntry, setGateEntry] = useState(''); const [gin, setGin] = useState(''); const [elaboradoPor, setElaboradoPor] = useState('');
  const [buyer, setBuyer] = useState(''); const [supplier, setSupplier] = useState(''); const [currency, setCurrency] = useState('MXN'); const [comentarios, setComentarios] = useState('');
  const [items, setItems] = useState([]); const [selected, setSelected] = useState({}); const [photos, setPhotos] = useState({});
  const [sortAsc, setSortAsc] = useState(true); const [busySave, setBusySave] = useState(false); const [pdfs, setPdfs] = useState(null);
  const camIdx = useRef(-1); const camInput = useRef(null);
  useEffect(() => { if (!users.length) fetchElaboradoPor().then(setUsers).catch(() => {}); }, [users.length, setUsers]);
  async function searchPO() {
    if (!po.trim()) return toast('Ingrese número de PO','error');
    try { const res = await fetchPO(po.trim(), users);
      setItems(res.items.map(it => ({ ...it, imprimir:'SENCILLA', copies:1, ubicacion:it.ubicacion||buscarUbicacionPorCodigo(it.code)||'' })));
      setSelected(Object.fromEntries(res.items.map((_, i) => [i, true])));
      setBuyer(res.buyer); setSupplier(res.supplier); setCurrency(res.currency||'MXN'); setPhotos({});
      if (res.elaboradoPorOpciones?.length) setUsers(res.elaboradoPorOpciones);
      toast(`${res.items.length} items${res.fromCache?' — caché local':''}`, res.fromCache?'info':'success');
    } catch (e) { toast(e.message,'error'); }
  }
  useEffect(() => { registerSearch(<div className="input-group"><input type="text" className="form-control uppercase-input" placeholder="Buscar PO…" value={po} onChange={e => setPo(e.target.value)} onKeyPress={e => e.key==='Enter' && searchPO()} style={{ borderRadius:'10px 0 0 10px' }} /><button className="btn btn-primary" onClick={searchPO} style={{ borderRadius:'0 10px 10px 0' }}><i className="fas fa-search"></i></button></div>); return () => registerSearch(null); }, [po]);
  const toggle = (i, v) => setSelected(s => ({ ...s, [i]: v }));
  const selAll = (v) => setSelected(Object.fromEntries(items.map((_, i) => [i, v])));
  const change = (i, k, v) => setItems(prev => prev.map((it, idx) => { if (idx !== i) return it; if (k === 'qty') { const max = it.originalQty||0; if (Number(v) > max) { toast(`Máximo: ${max}`,'error'); v = max; } } if (k === 'ubicacion') v = upper(v); return { ...it, [k]: v }; }));
  const suggest = (i, loc) => change(i, 'ubicacion', loc);
  const sortedItems = useMemo(() => { const arr = items.map((it, i) => ({ it, i })); arr.sort((a, b) => sortAsc ? (a.it.code||'').localeCompare(b.it.code||'') : (b.it.code||'').localeCompare(a.it.code||'')); return arr; }, [items, sortAsc]);
  const totals = useMemo(() => { let s = 0; items.forEach((r, i) => { if (selected[i]) s += (Number(r.qty)||0)*(Number(r.unitPrice)||0); }); return { sub:s, total:s*1.16 }; }, [items, selected]);
  const triggerCamera = (i) => { if (!factura) return toast('Ingrese Factura primero','error'); camIdx.current = i; camInput.current?.click(); };
  const onCam = async (e) => { const f = e.target.files[0]; if (!f) return; const c = await compressImage(f); setPhotos(p => ({ ...p, [camIdx.current]: c })); toast('Foto capturada'); e.target.value = ''; };
  function getSel() { const idxs = items.map((_, i) => i).filter(i => selected[i]); if (!idxs.length) return null; const common = { factura:upper(factura), fechaFactura, gateEntry:upper(gateEntry), gin:upper(gin), elaboradoPor, comentarios:upper(comentarios) }; if (!common.factura || !common.gin || !common.elaboradoPor) { toast('Faltan: Factura, GIN o Elaborado por','error'); return null; } return idxs.map(i => ({ ...items[i], ...common, ubicacion:upper(items[i].ubicacion), photoBase64:photos[i]||null })); }
  async function save() { const rows = getSel(); if (!rows) return; setBusySave(true); try { const res = await saveEntrada(rows, po, buyer, supplier); toast(res.message); preloadEntradas(); if (res.dataToPrint?.length) { setPdfs(await buildLabelPDFs(res.dataToPrint)); reset(); } else reset(); } catch (e) { toast(e.message,'error'); } finally { setBusySave(false); } }
  async function printLabels() { const rows = getSel(); if (!rows) return; const toPrint = rows.filter(r => r.imprimir !== 'NO'); if (!toPrint.length) return toast('Sin items para imprimir','error'); setPdfs(await buildLabelPDFs(toPrint)); }
  function reset() { setPo(''); setFactura(''); setGateEntry(''); setGin(''); setElaboradoPor(''); setBuyer(''); setSupplier(''); setComentarios(''); setItems([]); setSelected({}); setPhotos({}); setCurrency('MXN'); }
  return (
    <div className="view">
      <input type="file" ref={camInput} accept="image/*" capture="environment" style={{ display:'none' }} onChange={onCam} />
      <CardBox><SectionTitle><i className="fas fa-file-alt me-1"></i>Datos Generales</SectionTitle>
        <div className="row g-2">
          <div className="col-6 col-md-3"><label className="form-label">Factura *</label><input className="form-control uppercase-input" placeholder="F-12345" value={factura} onChange={e => setFactura(e.target.value)} /></div>
          <div className="col-6 col-md-3"><label className="form-label">Fecha Factura</label><input type="date" className="form-control" value={fechaFactura} onChange={e => setFechaFactura(e.target.value)} /></div>
          <div className="col-6 col-md-3"><label className="form-label">Gate Entry</label><input className="form-control uppercase-input" value={gateEntry} onChange={e => setGateEntry(e.target.value)} /></div>
          <div className="col-6 col-md-3"><label className="form-label">GIN *</label><input className="form-control uppercase-input" value={gin} onChange={e => setGin(e.target.value)} /></div>
          <div className="col-12 col-md-4"><label className="form-label">Elaborado por *</label><select className="form-select" value={elaboradoPor} onChange={e => setElaboradoPor(e.target.value)}><option value="">Seleccione…</option>{users.map(u => <option key={u}>{u}</option>)}</select></div>
          <div className="col-6 col-md-4"><label className="form-label">Comprador</label><input className="form-control readonly-field" value={buyer} readOnly /></div>
          <div className="col-6 col-md-4"><label className="form-label">Proveedor</label><input className="form-control readonly-field" value={supplier} readOnly /></div>
        </div>
      </CardBox>
      <div className="d-flex align-items-center justify-content-between mb-2 px-1">
        <div className="d-flex gap-2"><button className="btn btn-sm btn-outline-secondary" onClick={() => selAll(true)}>Todos</button><button className="btn btn-sm btn-outline-secondary" onClick={() => selAll(false)}>Ninguno</button><button className="btn btn-sm btn-outline-primary" onClick={() => setSortAsc(s => !s)}><i className="fas fa-sort-alpha-down"></i></button></div>
        <CountBadge>{items.length} items</CountBadge>
      </div>
      {sortedItems.map(({ it, i }) => (<EntradaCard key={i} index={i} item={it} selected={!!selected[i]} photo={photos[i]} onToggle={toggle} onChange={change} onCamera={triggerCamera} onSuggest={suggest} />))}
      <CardBox><SectionTitle><i className="fas fa-comment me-1"></i>Comentarios</SectionTitle><textarea rows="3" className="form-control uppercase-input" placeholder="Observaciones…" value={comentarios} onChange={e => setComentarios(e.target.value)} /></CardBox>
      <div className="summary-bar"><div><div className="s-label">Moneda</div><div className="s-val">{currency}</div></div><div><div className="s-label">Subtotal</div><div className="s-val">${totals.sub.toFixed(2)}</div></div><div><div className="s-label">Total +16%</div><div className="s-val">${totals.total.toFixed(2)}</div></div></div>
      <div className="bottom-actions">
        <LoadButton disabled={!items.length} onClick={printLabels} className="btn-main btn-print" style={{ flex:1 }}><i className="fas fa-print"></i><span>Etiquetas</span></LoadButton>
        <LoadButton busy={busySave} onClick={save} className="btn-main btn-save" style={{ flex:1 }}><i className="fas fa-save"></i><span>Guardar</span></LoadButton>
      </div>
      <Modal show={!!pdfs} onClose={() => setPdfs(null)} headClass="head-delete" title={<><i className="fas fa-file-pdf me-2"></i>Etiquetas Listas</>} maxWidth="440px" footer={<button className="btn btn-outline-secondary" onClick={() => setPdfs(null)}>Cerrar</button>}>
        <div className="d-grid gap-2">{pdfs && Object.keys(pdfs).map(k => (<button key={k} className="btn btn-outline-danger btn-lg text-start w-100" onClick={() => openBase64PDF(pdfs[k])}><i className="fas fa-file-pdf me-2"></i>Etiquetas {k}</button>))}</div>
      </Modal>
    </div>
  );
}