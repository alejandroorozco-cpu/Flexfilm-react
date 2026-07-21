import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { CardBox, LoadButton, useToast } from '../../shared/components/ui.jsx';
import { useAuth } from '../../core/auth/AuthContext.jsx';
import { useCacheStatus } from '../../core/cache/CacheStatusContext.jsx';
import { updateInvCacheLocal } from '../../core/cache/clientCache.js';
import ScannerModal from '../../shared/components/ScannerModal.jsx';
import * as invApi from './inventario.api.js';
function mapRows(rows) { return rows.map((r, idx) => ({ rowIndex:r[9]||(idx+2), code:(r[0]||'').toString().trim(), descripcion:(r[1]||'').toString().trim(), unidad:(r[2]||'').toString().trim(), cantidadERP:parseFloat(r[3])||0, locator:(r[4]||'').toString().trim(), orgCode:(r[5]||'').toString().trim(), cantidadFisica:r[6]===''||r[6]==null?null:parseFloat(r[6]) })); }

export default function InventarioPage() {
  const toast = useToast(); const { user } = useAuth(); const { preloadInventario } = useCacheStatus();
  const location = useLocation();
  const [term, setTerm] = useState(''); const [data, setData] = useState([]);
  const [pending, setPending] = useState({}); const [cache, setCache] = useState({});
  const [scan, setScan] = useState(false); const [reorderMode, setReorderMode] = useState(false);
  const [transfer, setTransfer] = useState(null); const [finding, setFinding] = useState(false);
  const [logsData, setLogsData] = useState(null); const [busy, setBusy] = useState(false);
  const [sort, setSort] = useState({ col:-1, dir:1 });

  async function run(tOv) {
    const q = (tOv ?? term).trim(); if (!q) return; setReorderMode(false); setBusy(true);
    try { const { local, server } = await invApi.search(q, user.email);
      if (local?.length) { const m = mapRows(local); m.sort((a, b) => a.locator.localeCompare(b.locator)); setData(m); toast(`${m.length} resultado(s) — caché local`,'info'); }
      const res = await server; if (res.success) { setData(res.results); if (!local?.length) toast(`${res.results.length} resultado(s)`); }
    } catch (e) { toast(e.message,'error'); } finally { setBusy(false); }
  }

  // Buscador de la topbar: recibimos el término por state y buscamos una sola vez.
  useEffect(() => { if (location.state?.target !== '/stock') return; const t = location.state?.term; if (t) { setTerm(t); run(t); } }, [location.state]);

  async function loadReorder() { setBusy(true); try { const r = await invApi.reorder(user.email); if (r.success) { setData(r.results); setReorderMode(true); } else toast(r.message,'error'); } catch (e) { toast(e.message,'error'); } finally { setBusy(false); } }
  const reg = (rowIndex, val, item) => { const nq = val===''?null:parseFloat(val); setCache(c => ({ ...c, [rowIndex]:{ code:item.code, desc:item.descripcion, locator:item.locator, erp:item.cantidadERP } })); setPending(p => { const np = { ...p }; if (nq===null) delete np[rowIndex]; else np[rowIndex]=nq; return np; }); };
  const changeCount = Object.keys(pending).length;
  async function saveInv() { const updates = Object.keys(pending).map(k => ({ rowIndex:parseInt(k), quantity:pending[k], expectedCode:cache[k].code })); setBusy(true); try { const r = await invApi.saveChanges(updates, user.email); if (r.success) { toast('Cambios guardados'); Object.keys(pending).forEach(k => updateInvCacheLocal(parseInt(k), pending[k])); setPending({}); setCache({}); preloadInventario(); } else toast(r.message,'error'); } catch (e) { toast(e.message,'error'); } finally { setBusy(false); } }
  async function doTransfer() { const d = { rowIndex:parseInt(transfer.rowIndex), nuevaUbicacion:transfer.loc, nuevaCantidad:parseFloat(transfer.qty) }; setBusy(true); try { const r = await invApi.transfer(d, user.email); toast(r.message, r.success?'success':'error'); if (r.success) run(); setTransfer(null); } catch (e) { toast(e.message,'error'); } finally { setBusy(false); } }
  async function doFinding(f) { setBusy(true); try { const r = await invApi.manualFinding(f, user.email); toast(r.message, r.success?'success':'error'); setFinding(false); } catch (e) { toast(e.message,'error'); } finally { setBusy(false); } }
  async function loadLogs(type) { setBusy(true); try { const r = await invApi.logs(type, user.email); setLogsData(r.success ? r : { headers:[], rows:[] }); } catch (e) { toast(e.message,'error'); } finally { setBusy(false); } }
  async function doSync() { if (!confirm('¿Sincronizar Stock?')) return; setBusy(true); try { const r = await invApi.sync(); preloadInventario(); toast(r.success?(r.message||'✓ Sync OK'):(r.message||'Error'), r.success?'success':'error'); } catch (e) { toast(e.message,'error'); } finally { setBusy(false); } }
  function sortInv(col) { const isNum = col===4; const dir = sort.col===col ? -sort.dir : 1; const keys = ['locator','orgCode','code','descripcion','cantidadERP']; setData(d => [...d].sort((a, b) => isNum ? (a[keys[col]]-b[keys[col]])*dir : a[keys[col]].toString().localeCompare(b[keys[col]].toString())*dir)); setSort({ col, dir }); }

  return (
    <div className="view">
      <ScannerModal show={scan} onClose={() => setScan(false)} onScan={(t) => { setScan(false); const nv = term ? (term + ' ' + t) : t; setTerm(nv); run(nv); }} />
      <div className="row g-2 mb-3">
        <div className="col-6 col-md-2 d-grid"><button className="btn btn-outline-dark fw-bold" onClick={() => setScan(true)}><i className="fas fa-qrcode me-1"></i>Escanear</button></div>
        <div className="col-6 col-md-2 d-grid"><button className="btn btn-warning text-white fw-bold" onClick={loadReorder}><i className="fas fa-exclamation-triangle me-1"></i>Reorden</button></div>
        <div className="col-6 col-md-2 d-grid"><button className="btn btn-info text-white fw-bold" onClick={() => setFinding(true)}><i className="fas fa-plus me-1"></i>Hallazgo</button></div>
        <div className="col-6 col-md-3 d-grid"><div className="dropdown w-100 h-100"><button className="btn btn-secondary w-100 h-100 fw-bold dropdown-toggle" data-bs-toggle="dropdown"><i className="fas fa-list me-1"></i>Registros</button><ul className="dropdown-menu shadow"><li><a className="dropdown-item" href="#" onClick={e => { e.preventDefault(); loadLogs('history'); }}>Historial</a></li><li><a className="dropdown-item" href="#" onClick={e => { e.preventDefault(); loadLogs('transfers'); }}>Transferencias</a></li><li><a className="dropdown-item" href="#" onClick={e => { e.preventDefault(); loadLogs('findings'); }}>Hallazgos</a></li><li><a className="dropdown-item" href="#" onClick={e => { e.preventDefault(); loadLogs('manual'); }}>Hallazgos Manuales</a></li></ul></div></div>
        <div className="col-12 col-md-3 d-grid"><LoadButton busy={busy} onClick={doSync} className="btn btn-dark fw-bold"><i className="fas fa-sync me-1"></i>Sync Almacén</LoadButton></div>
      </div>
      {reorderMode && <div className="alert alert-warning text-center fw-bold"><i className="fas fa-list-check me-1"></i>VISTA: PUNTO DE REORDEN <button className="btn-close float-end" onClick={() => setReorderMode(false)}></button></div>}
      {!data.length ? <div className="text-center py-5"><i className="fas fa-search fa-3x text-muted opacity-25"></i><p className="text-muted mt-3">{busy?'Cargando…':'Usa el buscador en la barra superior'}</p></div> :
        <CardBox style={{ padding:0, overflow:'hidden' }}><div className="inv-table-wrap"><table className="table table-hover mb-0 inv-table"><thead><tr><th onClick={() => sortInv(0)}>Ubicación</th><th onClick={() => sortInv(1)}>Org</th><th onClick={() => sortInv(2)}>Código</th><th onClick={() => sortInv(3)}>Descripción</th><th onClick={() => sortInv(4)}>ERP</th><th style={{ minWidth:90 }}>Físico</th><th>Dif</th><th>Acción</th></tr></thead>
          <tbody>{data.map(item => { const pend = pending.hasOwnProperty(item.rowIndex) ? pending[item.rowIndex] : (item.cantidadFisica!==null?item.cantidadFisica:''); const valNum = pend===''?0:pend; const diff = valNum-item.cantidadERP; const badge = diff===0 ? <span className="diff-zero">0</span> : diff>0 ? <span className="diff-pos">+{diff}</span> : <span className="diff-neg">{diff}</span>; return (
            <tr key={item.rowIndex}><td><span className="badge bg-dark" style={{ fontSize:'.72rem' }}>{item.locator}</span></td><td><small className="fw-bold text-muted">{item.orgCode}</small></td><td className="fw-bold text-primary">{item.code}</td><td><small>{item.descripcion}</small></td><td>{item.cantidadERP}</td><td><input type="number" className="form-control form-control-sm border-primary" style={{ width:80 }} value={pend} onChange={e => reg(item.rowIndex, e.target.value, item)} /></td><td>{badge}</td><td><button className="btn btn-sm btn-outline-secondary" onClick={() => setTransfer({ rowIndex:item.rowIndex, code:item.code, desc:item.descripcion, loc:'', qty:pending[item.rowIndex]||item.cantidadFisica||item.cantidadERP })}><i className="fas fa-exchange-alt"></i></button></td></tr>); })}</tbody></table></div></CardBox>}
      {changeCount > 0 && <div className="floating-save"><button className="btn btn-success fw-bold shadow" style={{ borderRadius:50, padding:'12px 24px' }} onClick={saveInv}><i className="fas fa-cart-arrow-down me-1"></i>Guardar <span className="badge bg-danger rounded-pill ms-1">{changeCount}</span></button></div>}
      {transfer && <div className="modal show d-block" style={{ background:'rgba(0,0,0,.5)' }}><div className="modal-dialog"><div className="modal-content"><div className="modal-header bg-warning"><h5 className="modal-title">Transferir Material</h5><button className="btn-close" onClick={() => setTransfer(null)}></button></div><div className="modal-body"><div className="mb-2 p-2 bg-light rounded"><span className="fw-bold text-primary">{transfer.code}</span><br /><small>{transfer.desc}</small></div><div className="mb-3"><label className="form-label">Destino</label><input className="form-control" value={transfer.loc} onChange={e => setTransfer({ ...transfer, loc:e.target.value })} /></div><div className="mb-3"><label className="form-label">Cantidad</label><input type="number" className="form-control" value={transfer.qty} onChange={e => setTransfer({ ...transfer, qty:e.target.value })} /></div></div><div className="modal-footer"><button className="btn btn-dark" onClick={doTransfer}>Confirmar</button></div></div></div></div>}
      {finding && <div className="modal show d-block" style={{ background:'rgba(0,0,0,.5)' }}><div className="modal-dialog"><div className="modal-content"><div className="modal-header bg-info text-white"><h5 className="modal-title">Registrar Hallazgo</h5><button className="btn-close" onClick={() => setFinding(false)}></button></div><div className="modal-body"><FindingForm onSave={doFinding} /></div></div></div></div>}
      {logsData && <div className="modal show d-block" style={{ background:'rgba(0,0,0,.5)' }}><div className="modal-dialog modal-xl"><div className="modal-content"><div className="modal-header bg-dark text-white"><h5 className="modal-title">Registros</h5><button className="btn-close btn-close-white" onClick={() => setLogsData(null)}></button></div><div className="modal-body p-0"><div className="table-responsive"><table className="table table-hover table-sm mb-0"><thead className="table-dark"><tr>{(logsData.headers||[]).map((h, i) => <th key={i}>{h}</th>)}</tr></thead><tbody>{(logsData.rows||[]).map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody></table></div></div></div></div></div>}
    </div>
  );
}
function FindingForm({ onSave }) { const [f, setF] = useState({ code:'', description:'', quantity:1, organization:'', location:'' }); return (<><div className="input-group mb-2"><input className="form-control" placeholder="Código" value={f.code} onChange={e => setF({ ...f, code:e.target.value })} /></div><input className="form-control mb-2" placeholder="Descripción" value={f.description} onChange={e => setF({ ...f, description:e.target.value })} /><div className="row g-2 mb-2"><div className="col-6"><input type="number" className="form-control" value={f.quantity} onChange={e => setF({ ...f, quantity:e.target.value })} /></div><div className="col-6"><input className="form-control" placeholder="Org" value={f.organization} onChange={e => setF({ ...f, organization:e.target.value })} /></div></div><input className="form-control mb-3" placeholder="Ubicación" value={f.location} onChange={e => setF({ ...f, location:e.target.value })} /><button className="btn btn-info text-white w-100" onClick={() => onSave(f)}>Guardar Hallazgo</button></>); }