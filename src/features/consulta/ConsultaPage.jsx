import { useEffect, useRef, useState } from 'react';
import { CardBox, SectionTitle, CountBadge, LoadButton, Modal, PhotoZone, useToast } from '../../shared/components/ui.jsx';
import { useCacheStatus } from '../../core/cache/CacheStatusContext.jsx';
import { compressImage } from '../../shared/utils/image.js';
import { upper } from '../../shared/utils/format.js';
import { updateEntradasCacheLocal, deleteEntradasCacheLocal } from '../../core/cache/clientCache.js';
import { buildLabelPDFs, openBase64PDF } from '../../shared/utils/pdf/labels.js';
import { consultar, actualizar, eliminar } from './consulta.api.js';
const COLS = [['0','FECHA'],['1','PR'],['2','PO'],['3','SUPPLIER'],['4','FACTURA'],['6','CODE'],['7','DESCRIPTION'],['10','GATE ENTRY'],['11','GIN'],['12','BUYER'],['13','USER'],['14','LOCATION'],['16','ELABORADO POR']];
export default function ConsultaPage({ registerSearch }) {
  const toast = useToast();
  const { users, setUsers } = useCacheStatus();
  const [col, setCol] = useState(''); const [term, setTerm] = useState('');
  const [headers, setHeaders] = useState([]); const [rows, setRows] = useState([]);
  const [sel, setSel] = useState({}); const [busy, setBusy] = useState(false);
  const [edit, setEdit] = useState(null); const [del, setDel] = useState(null);
  const [reimpr, setReimpr] = useState(false); const [pdfs, setPdfs] = useState(null);
  const editCam = useRef(null);
  async function run() {
    if (!col) return toast('Selecciona una columna','error');
    if (!term.trim()) return toast('Ingresa un valor','error');
    setBusy(true);
    try { const { local, server } = await consultar(term.trim(), col);
      if (local) { setHeaders(local.headers); setRows(local.rows); toast(`${local.rows.length} resultado(s) — caché local`,'info'); }
      const res = await server;
      if (res?.success) { if (res.elaboradoPorOpciones) setUsers(res.elaboradoPorOpciones); setHeaders(res.headers); setRows(res.items); if (!local) toast(`${res.items.length} resultado(s)`); }
    } catch (e) { toast(e.message,'error'); } finally { setBusy(false); }
  }
  useEffect(() => { registerSearch(<div className="input-group"><input className="form-control uppercase-input" placeholder="Buscar en historial…" value={term} onChange={e => setTerm(e.target.value)} onKeyPress={e => e.key==='Enter' && run()} style={{ borderRadius:'10px 0 0 10px' }} /><button className="btn btn-secondary" onClick={run} style={{ borderRadius:'0 10px 10px 0' }}><i className="fas fa-search"></i></button></div>); return () => registerSearch(null); }, [term, col]);
  const toggle = (i, v) => setSel(s => ({ ...s, [i]: v }));
  const selAll = (v) => setSel(Object.fromEntries(rows.map((_, i) => [i, v])));
  const selIdx = () => rows.map((_, i) => i).filter(i => sel[i]);
  function openEdit(i) { const r = rows[i]; const eid = r[18]; if (!eid) return toast('Registro sin ID','error'); setEdit({ i, eid, photo:null, gateEntry:r[10]||'', gin:r[11]||'', ubicacion:r[14]||'', comentarios:r[15]||'', elaboradoPor:r[16]||'' }); }
  const cambios = () => ({ gateEntry:edit.gateEntry, gin:edit.gin, ubicacion:edit.ubicacion, comentarios:edit.comentarios, elaboradoPor:edit.elaboradoPor });
  async function saveEdit() { setBusy(true); try { const res = await actualizar(edit.eid, cambios(), edit.photo); if (res.success) { toast(res.message); applyMem(edit.i, cambios()); updateEntradasCacheLocal(edit.eid, cambios()); setEdit(null); } else toast(res.error||'Error','error'); } catch (e) { toast(e.message,'error'); } finally { setBusy(false); } }
  function applyMem(i, c) { setRows(prev => prev.map((r, idx) => { if (idx !== i) return r; const n = [...r]; n[10]=upper(c.gateEntry); n[11]=upper(c.gin); n[14]=upper(c.ubicacion); n[15]=upper(c.comentarios); n[16]=c.elaboradoPor; return n; })); }
  async function confirmDel() { setBusy(true); try { const res = await eliminar(del.eid); if (res.success) { toast(res.message); deleteEntradasCacheLocal(del.eid); setRows(prev => prev.filter((_, idx) => idx !== del.i)); setDel(null); } else toast(res.error,'error'); } catch (e) { toast(e.message,'error'); } finally { setBusy(false); } }
  async function delSel() { const idxs = selIdx(); if (!idxs.length) return toast('Selecciona al menos 1','error'); if (!confirm(`¿Eliminar ${idxs.length} registro(s)?`)) return; setBusy(true); let ok = 0; for (const i of idxs) { const eid = rows[i]?.[18]; if (!eid) continue; try { const r = await eliminar(eid); if (r.success) { ok++; deleteEntradasCacheLocal(eid); } } catch (e) {} } const set = new Set(idxs.filter(i => rows[i]?.[18])); setRows(prev => prev.filter((_, i) => !set.has(i))); setSel({}); toast(`✅ ${ok} eliminado(s)`); setBusy(false); }
  async function reimprimir(tipo) { setReimpr(false); const idxs = selIdx(); if (!idxs.length) return; const items = idxs.map(i => { const r = rows[i]||[]; return { code:r[6]||'', description:r[7]||'', qty:r[8]||'', ubicacion:r[14]||'', location:r[14]||'', user:r[13]||'', factura:r[4]||'', po:r[2]||'', gin:r[11]||'', elaboradoPor:r[16]||'', fechaFactura:r[0]||'', imprimir:tipo, copies:1 }; }); setPdfs(await buildLabelPDFs(items)); }
  return (
    <div className="view">
      <input type="file" ref={editCam} accept="image/*" capture="environment" style={{ display:'none' }} onChange={async e => { const f = e.target.files[0]; if (!f) return; const c = await compressImage(f); setEdit(prev => ({ ...prev, photo:c })); e.target.value = ''; }} />
      <CardBox><SectionTitle><i className="fas fa-filter me-1"></i>Búsqueda</SectionTitle>
        <div className="row g-2">
          <div className="col-12 col-md-4"><label className="form-label">Columna</label><select className="form-select" value={col} onChange={e => setCol(e.target.value)}><option value="">Selecciona columna…</option>{COLS.map(c => <option key={c[0]} value={c[0]}>{c[1]}</option>)}</select></div>
          <div className="col-12 col-md-5"><label className="form-label">Valor</label><input className="form-control uppercase-input" placeholder="Escribe aquí…" value={term} onChange={e => setTerm(e.target.value)} onKeyPress={e => e.key==='Enter' && run()} /></div>
          <div className="col-12 col-md-3 d-flex align-items-end"><LoadButton busy={busy} onClick={run} className="btn btn-primary w-100 fw-bold"><i className="fas fa-search me-1"></i>Buscar</LoadButton></div>
        </div>
      </CardBox>
      <div className="d-flex align-items-center justify-content-between mb-2 flex-wrap gap-2">
        <div className="d-flex gap-2 align-items-center flex-wrap">
          <button className="btn btn-sm btn-outline-secondary fw-bold" onClick={() => selAll(true)}>Todo</button>
          <button className="btn btn-sm btn-outline-secondary" onClick={() => selAll(false)}>Ninguno</button>
          <button className="btn btn-sm btn-outline-danger fw-bold" onClick={delSel}>Eliminar sel.</button>
          <button className="btn btn-sm fw-bold text-white" style={{ background:'#e53e3e', border:'none', borderRadius:8 }} onClick={() => { if (!selIdx().length) return toast('Selecciona al menos 1','error'); setReimpr(true); }}>Reimprimir sel.</button>
        </div>
        <CountBadge>{rows.length} resultados</CountBadge>
      </div>
      <div className="consulta-wrap card-box" style={{ padding:0, overflow:'hidden' }}><div className="table-responsive">
        <table className="table table-hover mb-0" id="consultaTable">
          <thead>{headers.length ? <tr><th style={{ width:32 }}><input type="checkbox" onChange={e => selAll(e.target.checked)} /></th><th>#</th><th>Acciones</th>{headers.map((h, i) => i===17 ? <th key={i} style={{ display:'none' }}>{h}</th> : <th key={i}>{h}</th>)}</tr> : <tr><th className="text-center text-muted p-3" colSpan="3">Esperando consulta…</th></tr>}</thead>
          <tbody>
            {!rows.length ? <tr><td colSpan="22" className="text-center text-muted py-5">Sin resultados</td></tr> :
              rows.map((row, i) => { const eid = row[18]||''; const msgId = row[17]||''; const tg = msgId ? `https://t.me/c/3468740585/${msgId}` : '#'; return (
                <tr key={i}>
                  <td><input type="checkbox" checked={!!sel[i]} onChange={e => toggle(i, e.target.checked)} /></td>
                  <td>{i+1}</td>
                  <td style={{ whiteSpace:'nowrap' }}>{msgId ? <a href={tg} target="_blank" rel="noreferrer" className="btn btn-sm btn-outline-info me-1"><i className="fab fa-telegram-plane"></i></a> : null}<button className="btn btn-sm btn-outline-warning me-1" onClick={() => openEdit(i)}><i className="fas fa-edit"></i></button><button className="btn btn-sm btn-outline-danger" onClick={() => setDel({ i, eid, code:row[6], po:row[2], pr:row[1] })} disabled={!eid}><i className="fas fa-trash"></i></button></td>
                  {row.map((cell, ci) => ci===17 ? <td key={ci} style={{ display:'none' }}>{cell}</td> : ci===18 ? <td key={ci}><span className="badge-id">{cell||'—'}</span></td> : ci===7 ? <td key={ci}><a href={`https://www.google.com/search?q=${encodeURIComponent(cell)}`} target="_blank" rel="noreferrer" style={{ textDecoration:'none', color:'inherit' }}><i className="fas fa-search text-primary me-1"></i>{cell}</a></td> : <td key={ci}>{cell}</td>)}
                </tr>); })}
          </tbody>
        </table>
      </div></div>
      <Modal show={!!edit} onClose={() => setEdit(null)} headClass="head-edit" title={<><i className="fas fa-edit me-2"></i>Editar Registro {edit && <small style={{ opacity:.85, fontFamily:'monospace' }}>ID: {edit.eid}</small>}</>} footer={<><button className="btn btn-outline-secondary" onClick={() => setEdit(null)}>Cancelar</button><LoadButton busy={busy} onClick={saveEdit} className="btn fw-bold text-white" style={{ background:'var(--warn)', border:'none' }}><i className="fas fa-save me-1"></i>Guardar ahora</LoadButton></>}>
        {edit && <>
          <div className="mb-3"><label className="form-label"><i className="fas fa-camera me-1 text-primary"></i>Foto evidencia</label><div className="d-flex align-items-center gap-3"><PhotoZone src={edit.photo} onClick={() => editCam.current?.click()} /><small className="text-muted">Nueva foto → nuevo msg Telegram.</small></div></div>
          <div className="row g-2">
            <div className="col-6"><label className="form-label">Gate Entry</label><input className="form-control uppercase-input" value={edit.gateEntry} onChange={e => setEdit({ ...edit, gateEntry:e.target.value })} /></div>
            <div className="col-6"><label className="form-label">GIN</label><input className="form-control uppercase-input" value={edit.gin} onChange={e => setEdit({ ...edit, gin:e.target.value })} /></div>
            <div className="col-12"><label className="form-label">Ubicación</label><input className="form-control uppercase-input" value={edit.ubicacion} onChange={e => setEdit({ ...edit, ubicacion:e.target.value })} /></div>
            <div className="col-12"><label className="form-label">Comentarios</label><textarea rows="2" className="form-control uppercase-input" value={edit.comentarios} onChange={e => setEdit({ ...edit, comentarios:e.target.value })} /></div>
            <div className="col-12"><label className="form-label">Elaborado Por</label><select className="form-select" value={edit.elaboradoPor} onChange={e => setEdit({ ...edit, elaboradoPor:e.target.value })}><option value="">Seleccione…</option>{users.map(u => <option key={u}>{u}</option>)}</select></div>
          </div>
        </>}
      </Modal>
      <Modal show={!!del} onClose={() => setDel(null)} headClass="head-delete" title={<><i className="fas fa-exclamation-triangle me-2"></i>Confirmar Eliminación</>} maxWidth="400px" footer={<><button className="btn btn-outline-secondary" onClick={() => setDel(null)}>Cancelar</button><LoadButton busy={busy} onClick={confirmDel} className="btn btn-danger fw-bold"><i className="fas fa-trash me-1"></i>Eliminar</LoadButton></>}>
        {del && <p>¿Eliminar <span className="badge-id">{del.eid}</span> ({del.code}) de forma permanente?</p>}
      </Modal>
      <Modal show={reimpr} onClose={() => setReimpr(false)} headClass="head-delete" title={<><i className="fas fa-print me-2"></i>Reimprimir Etiquetas</>} maxWidth="420px" footer={<button className="btn btn-outline-secondary" onClick={() => setReimpr(false)}>Cancelar</button>}>
        <div className="d-grid gap-2"><button className="btn btn-outline-danger fw-bold" onClick={() => reimprimir('SENCILLA')}>Sencilla</button><button className="btn btn-outline-warning fw-bold" onClick={() => reimprimir('DOBLE')}>Doble</button><button className="btn btn-outline-primary fw-bold" onClick={() => reimprimir('TRIPLE')}>Triple</button></div>
      </Modal>
      <Modal show={!!pdfs} onClose={() => setPdfs(null)} headClass="head-delete" title={<><i className="fas fa-file-pdf me-2"></i>Etiquetas Listas</>} maxWidth="440px" footer={<button className="btn btn-outline-secondary" onClick={() => setPdfs(null)}>Cerrar</button>}>
        <div className="d-grid gap-2">{pdfs && Object.keys(pdfs).map(k => <button key={k} className="btn btn-outline-danger btn-lg text-start w-100" onClick={() => openBase64PDF(pdfs[k])}><i className="fas fa-file-pdf me-2"></i>Etiquetas {k}</button>)}</div>
      </Modal>
    </div>
  );
}