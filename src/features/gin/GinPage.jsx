import { useEffect, useRef, useState } from 'react';
import { CardBox, LoadButton, Modal, useToast } from '../../shared/components/ui.jsx';
import { fileToB64 } from '../../shared/utils/image.js';
import { todayISO } from '../../shared/utils/format.js';
import * as ginApi from './gin.api.js';
const STEPS = ['PO','Detalles','Documentos','Confirmar'];

export default function GinPage() {
  const toast = useToast();
  const [step, setStep] = useState(1);
  const [init, setInit] = useState(null);
  const [po, setPo] = useState(''); const [poData, setPoData] = useState(null);
  const [selItems, setSelItems] = useState({});
  const [rowEdit, setRowEdit] = useState({});
  const [vendor, setVendor] = useState(''); const [org, setOrg] = useState(''); const [invoice, setInvoice] = useState('');
  const [date, setDate] = useState(todayISO()); const [reason, setReason] = useState(''); const [unit, setUnit] = useState('');
  const [buyer, setBuyer] = useState(''); const [reporter, setReporter] = useState(''); const [coments, setComents] = useState('');
  const [facturaFiles, setFacturaFiles] = useState([]); const [materialFiles, setMaterialFiles] = useState([]);
  const [busy, setBusy] = useState(false); const [resultId, setResultId] = useState(null);
  const facturaInputRef = useRef(null); const materialInputRef = useRef(null);

  useEffect(() => { ginApi.initialData().then(setInit).catch(e => toast('Error GIN: '+e.message,'error')); }, []);

  const updCell = (i, k, v) => setRowEdit(p => ({ ...p, [i]: { ...(p[i] || {}), [k]: v } }));

  async function search() {
    if (!po.trim()) return toast('Ingresa una PO','error');
    if (po.trim()==='0') { setPoData({ success:false, items:[] }); setRowEdit({}); setStep(2); return; }
    setBusy(true);
    try {
      const res = await ginApi.searchPO(po.trim());
      if (res.success) {
        setPoData(res);
        setRowEdit(Object.fromEntries((res.items||[]).map((it,i) => [i, { qty: it.QUANTITY||'', ubicacion:'', comentarios:'' }])));
        setVendor(res.vendorName||''); setOrg(res.orgCode||'');
        toast(`${res.items.length} items${res.fromCache?' — caché':''}`, res.fromCache?'info':'success');
      } else if (res.allowContinue) { toast('PO no encontrada. Puedes continuar manualmente.','info'); setPoData({ success:false, items:[] }); setRowEdit({}); }
      else toast(res.message,'error');
    } catch (e) { toast(e.message,'error'); } finally { setBusy(false); }
  }

  const toggleItem = (i, v) => setSelItems(s => ({ ...s, [i]: v }));

  function next(target) {
    if (target === 2) { if (!poData) return toast('Busca una PO primero','error'); if (poData.success && !Object.values(selItems).some(Boolean)) return toast('Selecciona al menos un item','error'); }
    if (target === 3) { if (!invoice.trim()) return toast('Factura obligatoria','error'); if (!date) return toast('Fecha obligatoria','error'); if (!reason) return toast('Selecciona motivo','error'); if (!buyer) return toast('Selecciona comprador','error'); if (!reporter) return toast('Selecciona quien reporta','error'); }
    if (target === 4) { if (!materialFiles.length) return toast('Sube al menos una foto del material','error'); }
    setStep(target);
  }

  const onFiles = (e, setter) => { const fs = Array.from(e.target.files || []); if (fs.length) setter(prev => [...prev, ...fs]); e.target.value = ''; };

  async function submit() {
    setBusy(true);
    try {
      const items = poData?.success
        ? (poData.items||[]).map((it, i) => selItems[i]
            ? { ...it, QUANTITY: rowEdit[i]?.qty ?? it.QUANTITY, UBICACION: rowEdit[i]?.ubicacion ?? '', COMENTARIOS: rowEdit[i]?.comentarios ?? '' }
            : null).filter(Boolean)
        : [];
      const formData = { poNumber:po, vendorName:vendor, orgCode:org, invoice, invoiceReceivedDate:date, reason, unit, buyerExpeditor:buyer, reportedBy:reporter, comentarios:coments, items };
      const pF = await Promise.all(facturaFiles.map(async f => ({ name:f.name, mimeType:f.type, data:(await fileToB64(f)).split(',')[1] })));
      const pM = await Promise.all(materialFiles.map(async f => ({ name:f.name, mimeType:f.type, data:(await fileToB64(f)).split(',')[1] })));
      const res = await ginApi.submit(formData, pF, pM);
      if (res.success) setResultId(res.id); else toast(res.message||'Error','error');
    } catch (e) { toast(e.message,'error'); } finally { setBusy(false); }
  }

  function reset() { setStep(1); setPo(''); setPoData(null); setSelItems({}); setRowEdit({}); setVendor(''); setOrg(''); setInvoice(''); setDate(todayISO()); setReason(''); setUnit(''); setBuyer(''); setReporter(''); setComents(''); setFacturaFiles([]); setMaterialFiles([]); setResultId(null); }

  return (
    <div className="view">
      {/* Inputs de archivo OCULTOS, disparados por ref (técnica robusta del original) */}
      <input ref={facturaInputRef} type="file" accept="image/*,.pdf" multiple style={{ display:'none' }} onChange={e => onFiles(e, setFacturaFiles)} />
      <input ref={materialInputRef} type="file" accept="image/*" multiple style={{ display:'none' }} onChange={e => onFiles(e, setMaterialFiles)} />

      <CardBox>
        <div className="step-progress">{STEPS.map((s, i) => { const n = i+1; return (<div key={n} className={`step ${n<step?'done':n===step?'active':''}`}><div className="step-icon">{n<step?'✓':n}</div><div className="step-label">{s}</div></div>); })}</div>

        {step===1 && <div>
          <div className="row g-2 mb-3"><div className="col-md-8"><label className="form-label">Número de PO</label><input className="form-control" placeholder="En caso de no tener PO, colocar 0" value={po} onChange={e => setPo(e.target.value)} onKeyPress={e => e.key==='Enter' && search()} /></div><div className="col-md-4 d-flex align-items-end"><LoadButton busy={busy} onClick={search} className="btn btn-primary w-100"><i className="fas fa-search me-1"></i>Buscar</LoadButton></div></div>
          {poData?.success && <div className="table-responsive"><table className="table table-striped table-sm"><thead className="table-dark"><tr><th>Sel.</th><th>Código</th><th>Descripción</th><th>Cantidad</th><th>PR</th><th>Ubicación</th><th>Comentarios</th></tr></thead><tbody>
            {poData.items.map((it, i) => (
              <tr key={i}>
                <td><input type="checkbox" className="form-check-input" checked={!!selItems[i]} onChange={e => toggleItem(i, e.target.checked)} /></td>
                <td>{it.ITEM_CODE}</td>
                <td>{it.DESCRIPTION}</td>
                <td><input type="number" className="form-control form-control-sm" style={{ width:80 }} value={rowEdit[i]?.qty ?? it.QUANTITY ?? ''} onChange={e => updCell(i, 'qty', e.target.value)} /></td>
                <td>{it.REQ_CANCELL}</td>
                <td><input className="form-control form-control-sm" placeholder="Ubicación" value={rowEdit[i]?.ubicacion ?? ''} onChange={e => updCell(i, 'ubicacion', e.target.value)} /></td>
                <td><input className="form-control form-control-sm" placeholder="Comentarios" value={rowEdit[i]?.comentarios ?? ''} onChange={e => updCell(i, 'comentarios', e.target.value)} /></td>
              </tr>
            ))}
          </tbody></table></div>}
          <div className="d-flex justify-content-end mt-3"><button className="btn btn-primary" onClick={() => next(2)}>Siguiente <i className="fas fa-arrow-right ms-1"></i></button></div>
        </div>}

        {step===2 && <div>
          <div className="row g-2 mb-3">
            <div className="col-md-6"><label className="form-label">Proveedor</label><input className="form-control" value={vendor} onChange={e => setVendor(e.target.value)} /></div>
            <div className="col-md-6"><label className="form-label">Org</label><input className="form-control" value={org} onChange={e => setOrg(e.target.value)} /></div>
            <div className="col-md-6"><label className="form-label">Factura/Invoice *</label><input className="form-control" value={invoice} onChange={e => setInvoice(e.target.value)} /></div>
            <div className="col-md-6"><label className="form-label">Fecha recepción *</label><input type="date" className="form-control" value={date} onChange={e => setDate(e.target.value)} /></div>
            <div className="col-md-6"><label className="form-label">Motivo *</label><select className="form-select" value={reason} onChange={e => setReason(e.target.value)}><option value="">Seleccione…</option>{(init?.reasons||[]).map(r => <option key={r}>{r}</option>)}</select></div>
            <div className="col-md-6"><label className="form-label">Unidad</label><input className="form-control" placeholder="PZ, KG…" value={unit} onChange={e => setUnit(e.target.value)} /></div>
            <div className="col-md-6"><label className="form-label">Comprador/Expeditor *</label><select className="form-select" value={buyer} onChange={e => setBuyer(e.target.value)}><option value="">Seleccione…</option>{(init?.buyers||[]).map(b => <option key={b.nombre} value={b.nombre}>{b.nombre}</option>)}</select></div>
            <div className="col-md-6"><label className="form-label">Reportado por *</label><select className="form-select" value={reporter} onChange={e => setReporter(e.target.value)}><option value="">Seleccione…</option>{(init?.reporters||[]).map(r => <option key={r}>{r}</option>)}</select></div>
            <div className="col-12"><label className="form-label">Comentarios</label><textarea rows="2" className="form-control" value={coments} onChange={e => setComents(e.target.value)} /></div>
          </div>
          <div className="d-flex justify-content-between"><button className="btn btn-outline-secondary" onClick={() => setStep(1)}><i className="fas fa-arrow-left me-1"></i>Anterior</button><button className="btn btn-primary" onClick={() => next(3)}>Siguiente <i className="fas fa-arrow-right ms-1"></i></button></div>
        </div>}

        {step===3 && <div>
          <div className="row g-3 mb-3">
            <div className="col-md-6"><CardBox style={{ borderLeft:'4px solid #0f9d58' }}>
              <div className="section-title" style={{ color:'#0f9d58' }}>Factura / Invoice</div>
              <button type="button" className="btn btn-outline-success btn-sm mb-2" onClick={() => facturaInputRef.current?.click()}><i className="fas fa-upload me-1"></i>Subir archivos</button>
              {facturaFiles.length === 0 && <div className="text-muted small fst-italic">Sin archivos aún.</div>}
              {facturaFiles.map((f, i) => <div key={i} className="file-item"><i className="fas fa-file me-2"></i><span className="file-name">{f.name}</span><i className="fas fa-times remove-file" onClick={() => setFacturaFiles(p => p.filter((_, j) => j!==i))}></i></div>)}
            </CardBox></div>
            <div className="col-md-6"><CardBox style={{ borderLeft:'4px solid var(--warn)' }}>
              <div className="section-title" style={{ color:'var(--warn)' }}>Foto del Material *</div>
              <button type="button" className="btn btn-outline-warning btn-sm mb-2" onClick={() => materialInputRef.current?.click()}><i className="fas fa-camera me-1"></i>Subir fotos</button>
              {materialFiles.length === 0 && <div className="text-muted small fst-italic">Sin fotos aún.</div>}
              {materialFiles.map((f, i) => <div key={i} className="file-item"><i className="fas fa-image me-2"></i><span className="file-name">{f.name}</span><i className="fas fa-times remove-file" onClick={() => setMaterialFiles(p => p.filter((_, j) => j!==i))}></i></div>)}
            </CardBox></div>
          </div>
          <div className="alert alert-info py-2"><i className="fas fa-info-circle me-1"></i>Al menos una foto del material es obligatoria.</div>
          <div className="d-flex justify-content-between"><button className="btn btn-outline-secondary" onClick={() => setStep(2)}><i className="fas fa-arrow-left me-1"></i>Anterior</button><button className="btn btn-primary" onClick={() => next(4)}>Siguiente <i className="fas fa-arrow-right ms-1"></i></button></div>
        </div>}

        {step===4 && <div>
          <CardBox style={{ border:'2px solid var(--gin-color)' }}><div className="section-title" style={{ color:'var(--gin-color)' }}>Resumen del registro</div>
            <div className="row g-2"><div className="col-6"><strong>PO:</strong> {po}</div><div className="col-6"><strong>Proveedor:</strong> {vendor}</div><div className="col-6"><strong>Factura:</strong> {invoice}</div><div className="col-6"><strong>Fecha:</strong> {date}</div><div className="col-6"><strong>Motivo:</strong> {reason}</div><div className="col-6"><strong>Comprador:</strong> {buyer}</div><div className="col-12"><strong>Comentarios:</strong> {coments||'Ninguno'}</div>
              <div className="col-12"><strong>Items:</strong> <ul className="mt-1">{poData?.success ? (poData.items||[]).map((it, i) => selItems[i] ? <li key={i}>{it.ITEM_CODE}: {it.DESCRIPTION}{rowEdit[i]?.ubicacion ? ` — Ubic: ${rowEdit[i].ubicacion}` : ''}{rowEdit[i]?.comentarios ? ` — Obs: ${rowEdit[i].comentarios}` : ''}</li> : null) : <li>Registro manual</li>}</ul></div>
              <div className="col-12"><strong>Archivos:</strong> <ul className="mt-1">{[...facturaFiles, ...materialFiles].map((f, i) => <li key={i}>{f.name}</li>)}</ul></div>
            </div>
          </CardBox>
          <div className="d-flex justify-content-between mt-3"><button className="btn btn-outline-secondary" onClick={() => setStep(3)}><i className="fas fa-arrow-left me-1"></i>Anterior</button><LoadButton busy={busy} onClick={submit} className="btn-main btn-gin" style={{ width:'auto', padding:'12px 24px' }}><i className="fas fa-paper-plane me-2"></i>Enviar Registro</LoadButton></div>
        </div>}
      </CardBox>

      <Modal show={!!resultId} onClose={reset} headClass="" title={<><i className="fas fa-check-circle me-2 text-success"></i>Registro Exitoso</>} maxWidth="400px" footer={<button className="btn btn-success fw-bold w-100" onClick={reset}><i className="fas fa-plus me-2"></i>Nuevo Registro</button>}>
        <div className="text-center"><i className="fas fa-check-circle fa-4x text-success mb-3"></i><h5>Pendiente registrado</h5><div className="alert alert-light mt-2"><strong>ID:</strong> <span className="fw-bold" style={{ fontFamily:'monospace' }}>{resultId}</span></div><p className="text-muted small">Se envió correo de confirmación al comprador.</p></div>
      </Modal>
    </div>
  );
}