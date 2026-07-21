import { useEffect, useRef, useState } from 'react';
import { CardBox, SectionTitle, LoadButton, useToast } from '../../shared/components/ui.jsx';
import SignatureField from '../../shared/components/SignatureField.jsx';
import { fileToB64 } from '../../shared/utils/image.js';
import * as respApi from './responsiva.api.js';
let _id = 1;
export default function ResponsivaPage() {
  const toast = useToast();
  const [tab, setTab] = useState('nueva');
  const [data, setData] = useState(null);
  const [empId, setEmpId] = useState(''); const [empNombre, setEmpNombre] = useState(''); const [area, setArea] = useState(''); const [linea, setLinea] = useState('');
  const [items, setItems] = useState([{ id:_id++, cant:1, cod:'', desc:'', obs:'', responsables:[], fotoFile:null }]);
  const [busy, setBusy] = useState(false);
  const mainPad = useRef(null);
  const [folioBuscar, setFolioBuscar] = useState(''); const [resultado, setResultado] = useState(null);
  const [coModal, setCoModal] = useState(null); const modalPad = useRef(null);
  useEffect(() => { respApi.getData().then(res => { if (res.success) setData(res); else toast('Error Responsiva: '+(res.message||''),'error'); }).catch(e => toast(e.message,'error')); }, []);
  useEffect(() => { const emp = data?.empleados?.find(e => e.id === empId.trim()); setEmpNombre(emp ? emp.nombre : ''); }, [empId, data]);
  const addItem = () => setItems(p => [...p, { id:_id++, cant:1, cod:'', desc:'', obs:'', responsables:[], fotoFile:null }]);
  const delItem = (id) => { if (items.length <= 1) return toast('Mínimo 1 material','error'); setItems(p => p.filter(i => i.id !== id)); };
  const upd = (id, k, v) => setItems(p => p.map(i => { if (i.id !== id) return i; if (k==='cod') { v = v.toUpperCase(); const found = data?.inventario?.find(inv => inv.cod === v); if (found) return { ...i, cod:v, desc:found.desc }; } if (k==='desc'||k==='obs') v = v.toUpperCase(); return { ...i, [k]:v }; }));
  async function enviar() {
    if (!empId || !empNombre) return toast('Seleccione un empleado','error');
    if (!area) return toast('Seleccione un área','error');
    const validos = items.filter(i => i.cod); if (!validos.length) return toast('Agregue al menos un material con código','error');
    if (!mainPad.current || mainPad.current.isEmpty()) return toast('La firma del responsable es obligatoria','error');
    setBusy(true);
    try { const itemsFinal = []; for (const h of validos) { itemsFinal.push({ cant:h.cant||1, cod:h.cod, desc:h.desc, obs:h.obs, fotoBase64:h.fotoFile?await fileToB64(h.fotoFile):null, responsables:h.responsables }); }
      const res = await respApi.procesar({ empleadoId:empId, empleadoNombre:empNombre, area, linea, firmaBase64:mainPad.current.toDataURL(), jsonItems:JSON.stringify(itemsFinal) });
      if (res.success) { toast(`Responsiva registrada: ${res.id}`); setEmpId(''); setItems([{ id:_id++, cant:1, cod:'', desc:'', obs:'', responsables:[], fotoFile:null }]); mainPad.current.clear(); } else toast('Error: '+(res.error||res.message),'error');
    } catch (e) { toast(e.message,'error'); } finally { setBusy(false); }
  }
  async function buscarF() { if (!folioBuscar.trim()) return toast('Ingrese un folio','error'); try { const res = await respApi.buscarFolio(folioBuscar.trim()); setResultado(res); } catch (e) { toast(e.message,'error'); } }
  function saveCoResp() {
    const id = coModal.empId?.trim(); const nombre = coModal.empNombre?.trim();
    if (!id || !nombre) return toast('Empleado inválido','error');
    if (!modalPad.current || modalPad.current.isEmpty()) return toast('Firma obligatoria','error');
    if (coModal.mode === 'new') { setItems(p => p.map(i => i.id===coModal.itemId ? { ...i, responsables:[...i.responsables, { id, nombre, firmaBase64:modalPad.current.toDataURL() }] } : i)); setCoModal(null); }
    else { respApi.agregarCoResp({ folio:coModal.folio, codigoItem:coModal.cod, empleadoId:id, empleadoNombre:nombre, firmaBase64:modalPad.current.toDataURL() }).then(r => { toast(r.success?'Co-responsable agregado':'Error: '+r.error, r.success?'success':'error'); setCoModal(null); }).catch(e => toast(e.message,'error')); }
  }
  return (
    <div className="view">
      <CardBox>
        <ul className="nav nav-tabs mb-3"><li className="nav-item"><button className={`nav-link fw-bold ${tab==='nueva'?'active':''}`} onClick={() => setTab('nueva')}><i className="fas fa-plus-circle me-1"></i>Nueva Responsiva</button></li><li className="nav-item"><button className={`nav-link fw-bold ${tab==='buscar'?'active':''}`} onClick={() => setTab('buscar')}><i className="fas fa-search me-1"></i>Buscar / Co-Resp</button></li></ul>
        {tab==='nueva' && <>
          <SectionTitle><i className="fas fa-user me-1"></i>Responsable Principal</SectionTitle>
          <div className="row g-2 mb-3">
            <div className="col-6 col-md-3"><label className="form-label">No. Empleado</label><input className="form-control uppercase-input" list="respEmpList" value={empId} onChange={e => setEmpId(e.target.value)} /><datalist id="respEmpList">{(data?.empleados||[]).map(e => <option key={e.id} value={e.id}>{e.nombre}</option>)}</datalist></div>
            <div className="col-6 col-md-5"><label className="form-label">Nombre</label><input className="form-control" value={empNombre} readOnly style={{ background:'#f8fafc' }} /></div>
            <div className="col-6 col-md-2"><label className="form-label">Área</label><select className="form-select" value={area} onChange={e => setArea(e.target.value)}><option value="">Área…</option>{(data?.areas||[]).map(a => <option key={a}>{a}</option>)}</select></div>
            <div className="col-6 col-md-2"><label className="form-label">Línea</label><select className="form-select" value={linea} onChange={e => setLinea(e.target.value)}><option value="">Línea…</option>{(data?.lineas||[]).map(l => <option key={l}>{l}</option>)}</select></div>
          </div>
          <SectionTitle><i className="fas fa-tools me-1"></i>Materiales</SectionTitle>
          {items.map(item => (
            <div key={item.id} className="resp-item-card">
              <button onClick={() => delItem(item.id)} style={{ position:'absolute', top:8, right:8, background:'none', border:'none', color:'#ef4444', fontSize:'1.1rem', cursor:'pointer' }}><i className="fas fa-times-circle"></i></button>
              <div className="row g-2">
                <div className="col-3 col-md-2"><label className="form-label">Cant.</label><input type="number" className="form-control" value={item.cant} min="1" onChange={e => upd(item.id, 'cant', e.target.value)} /></div>
                <div className="col-9 col-md-3"><label className="form-label">Código</label><input className="form-control uppercase-input" value={item.cod} onChange={e => upd(item.id, 'cod', e.target.value)} /></div>
                <div className="col-12 col-md-7"><label className="form-label">Descripción</label><input className="form-control uppercase-input" value={item.desc} onChange={e => upd(item.id, 'desc', e.target.value)} /></div>
                <div className="col-12"><label className="form-label">Observaciones</label><input className="form-control uppercase-input" value={item.obs} onChange={e => upd(item.id, 'obs', e.target.value)} /></div>
                <div className="col-md-6"><label className="form-label"><i className="fas fa-camera me-1"></i>Foto Evidencia</label><input type="file" accept="image/*" className="form-control" onChange={e => setItems(p => p.map(i => i.id===item.id ? { ...i, fotoFile:e.target.files[0]||null } : i))} />{item.fotoFile && <small className="text-success"><i className="fas fa-check-circle me-1"></i>{item.fotoFile.name}</small>}</div>
                <div className="col-md-6"><label className="form-label"><i className="fas fa-users me-1"></i>Co-Responsables</label><div className="border rounded p-2 d-flex justify-content-between align-items-center" style={{ minHeight:42, background:'#f8fafc' }}><div>{item.responsables.length ? item.responsables.map((r, i) => <span key={i} className="resp-badge-co">{r.nombre.split(' ')[0]}<i className="fas fa-times-circle ms-1" style={{ cursor:'pointer' }} onClick={() => setItems(p => p.map(x => x.id===item.id ? { ...x, responsables:x.responsables.filter((_, j) => j!==i) } : x))}></i></span>) : <span className="text-muted small fst-italic">Nadie</span>}</div><button className="btn btn-sm btn-outline-dark" onClick={() => setCoModal({ mode:'new', itemId:item.id, empId:'', empNombre:'' })}><i className="fas fa-user-plus"></i></button></div></div>
              </div>
            </div>
          ))}
          <div className="text-end mb-3"><button className="btn btn-sm btn-outline-success" onClick={addItem}><i className="fas fa-plus me-1"></i>Agregar Material</button></div>
          <CardBox style={{ borderLeft:'4px solid var(--warn)' }}><SectionTitle>Firma del Responsable</SectionTitle><SignatureField padRef={mainPad} /><button className="btn btn-sm btn-outline-secondary mt-2" onClick={() => mainPad.current?.clear()}>Limpiar</button></CardBox>
          <LoadButton busy={busy} onClick={enviar} className="btn btn-primary btn-lg w-100 fw-bold"><i className="fas fa-paper-plane me-2"></i>Registrar y Enviar</LoadButton>
        </>}
        {tab==='buscar' && <>
          <SectionTitle><i className="fas fa-search me-1"></i>Buscar Folio</SectionTitle>
          <div className="input-group mb-3"><input className="form-control uppercase-input" placeholder="Ej. CR105" value={folioBuscar} onChange={e => setFolioBuscar(e.target.value)} /><button className="btn btn-primary" onClick={buscarF}>Buscar</button></div>
          {resultado && (!resultado.success ? <div className="alert alert-warning">{resultado.message||'No encontrado'}</div> : <div className="list-group">{resultado.datos.map((d, i) => <div key={i} className="list-group-item d-flex justify-content-between align-items-center"><div><strong>{d.cod}</strong> — {d.desc}<br /><small className="text-muted">{d.titular}</small></div><button className="btn btn-sm btn-outline-primary" onClick={() => setCoModal({ mode:'update', folio:d.folio, cod:d.cod, empId:'', empNombre:'' })}>Agregar Persona</button></div>)}</div>)}
        </>}
      </CardBox>
      {coModal && <div style={{ display:'flex', position:'fixed', inset:0, background:'rgba(0,0,0,.5)', zIndex:9000, alignItems:'center', justifyContent:'center' }}>
        <div style={{ background:'#fff', borderRadius:16, padding:24, width:'min(480px,95vw)', maxHeight:'90vh', overflowY:'auto' }}>
          <div className="d-flex justify-content-between align-items-center mb-3"><strong>Firma Co-Responsable</strong><button className="btn btn-sm btn-outline-secondary" onClick={() => setCoModal(null)}><i className="fas fa-times"></i></button></div>
          <div className="row g-2 mb-3"><div className="col-5"><label className="form-label">No. Empleado</label><input className="form-control uppercase-input" list="respEmpList" value={coModal.empId} onChange={e => { const emp = data?.empleados?.find(x => x.id===e.target.value.trim()); setCoModal({ ...coModal, empId:e.target.value, empNombre:emp?emp.nombre:'' }); }} /></div><div className="col-7"><label className="form-label">Nombre</label><input className="form-control" value={coModal.empNombre} readOnly style={{ background:'#f8fafc' }} /></div></div>
          <label className="form-label">Firma</label>
          <SignatureField padRef={modalPad} height={150} />
          <div className="d-flex justify-content-between mt-3"><button className="btn btn-sm btn-outline-secondary" onClick={() => modalPad.current?.clear()}>Borrar firma</button><button className="btn btn-dark" onClick={saveCoResp}>Guardar</button></div>
        </div>
      </div>}
    </div>
  );
}