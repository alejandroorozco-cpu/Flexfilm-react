import { useRef, useState } from 'react';
import { CardBox, SectionTitle, LoadButton, useToast } from '../../shared/components/ui.jsx';
import SignatureField from '../../shared/components/SignatureField.jsx';
import * as unifApi from './uniformes.api.js';
const KEYS = ['zapatos','camisa','pantalon','overol','cofia'];
const ICONS = { zapatos:'fa-boot', camisa:'fa-shirt', pantalon:'fa-person-half-dress', overol:'fa-vest', cofia:'fa-head-side-mask' };
export default function UniformesPage() {
  const toast = useToast();
  const [num, setNum] = useState(''); const [emp, setEmp] = useState(null);
  const [sel, setSel] = useState({}); const [busy, setBusy] = useState(false);
  const [acepto, setAcepto] = useState(false); const pad = useRef(null);
  async function buscar() { if (!num.trim()) return toast('Ingrese número de empleado','error'); setBusy(true); try { const res = await unifApi.getEmpleado(num.trim()); if (res.success) { setEmp(res); setSel({}); setAcepto(false); } else toast(res.message||'No encontrado','error'); } catch (e) { toast(e.message,'error'); } finally { setBusy(false); } }
  const toggle = (k) => { if (!emp?.autorizado) return; setSel(s => ({ ...s, [k]:!s[k] })); };
  const hasSel = KEYS.some(k => sel[k]);
  const canFinish = hasSel && acepto && pad.current && !pad.current.isEmpty();
  async function finalizar() { if (!emp || !pad.current || pad.current.isEmpty()) return; setBusy(true); try { const payload = { ...emp, firma:pad.current.toDataURL(), items:sel, comentarios:'' }; const res = await unifApi.registrar(payload); if (res.success) { toast('¡Registro exitoso!'); reset(); } else toast('Error: '+res.message,'error'); } catch (e) { toast(e.message,'error'); } finally { setBusy(false); } }
  function reset() { setEmp(null); setSel({}); setNum(''); setAcepto(false); }
  return (
    <div className="view">
      <CardBox>
        {!emp && <>
          <SectionTitle><i className="fas fa-search me-1"></i>Buscar Colaborador</SectionTitle>
          <div className="input-group input-group-lg"><input className="form-control" placeholder="Número de empleado…" value={num} onChange={e => setNum(e.target.value)} onKeyPress={e => e.key==='Enter' && buscar()} /><LoadButton busy={busy} onClick={buscar} className="btn btn-primary"><i className="fas fa-arrow-right"></i></LoadButton></div>
        </>}
        {emp && <>
          {emp.adelanto && emp.adelanto!=='N/A' && <div style={{ border:'3px solid #dc3545', background:'#fff5f5', borderRadius:12, padding:16, margin:'12px 0' }} className="d-flex align-items-center gap-3"><i className="fas fa-exclamation-triangle text-danger fa-2x"></i><div><strong className="text-danger">¡ADELANTO DETECTADO!</strong><br /><span>Registrado: <strong className="text-danger">{emp.adelanto}</strong></span><br /><small className="fw-bold">PROHIBIDO ENTREGAR DUPLICADO SIN AUTORIZACIÓN.</small></div></div>}
          {!emp.autorizado && <div style={{ border:'2px solid #ef4444', background:'#fef2f2', borderRadius:12, padding:16, margin:'12px 0', color:'#b91c1c' }}><i className="fas fa-user-slash me-2"></i><strong>No está considerado para esta entrega.</strong><p className="mb-0 mt-1">Su organización no cuenta con autorización vigente.</p></div>}
          <CardBox className="mt-3"><SectionTitle><i className="fas fa-id-card me-1"></i>Datos Generales</SectionTitle>
            <div className="row g-2 mt-1"><div className="col-6 col-md-3"><div className="form-label">Nombre</div><div className="fw-bold">{emp.nombre}</div></div><div className="col-6 col-md-2"><div className="form-label">Empleado</div><div className="fw-bold">{emp.numEmp}</div></div><div className="col-6 col-md-3"><div className="form-label">Organización</div><div className="fw-bold text-primary">{emp.organizacion}</div></div><div className="col-6 col-md-2"><div className="form-label">Área</div><div>{emp.area}</div></div><div className="col-6 col-md-2"><div className="form-label">Pedido</div><div>{emp.pedido}</div></div><div className="col-6 col-md-2"><div className="form-label">Cód. Unitam</div><div className="fw-bold text-info">{emp.codigoUnitam}</div></div></div>
          </CardBox>
          <CardBox className="mt-3"><SectionTitle><i className="fas fa-shield-halved me-1"></i>Conjunto de Seguridad</SectionTitle>
            <div className="row g-3 mt-1">{KEYS.map(k => { const delivered = emp.entregados?.[k]; const val = k==='cofia' ? 'ENTREGAR' : emp[k]; return (<div key={k} className="col-6 col-md-4"><div className={`uniform-sel-card ${sel[k]?'selected':''} ${delivered?'delivered':''}`} onClick={() => toggle(k)}><div className="uc-icon"><i className={`fas ${ICONS[k]}`}></i></div><div className="uc-label">{k}</div><div className="uc-val">{val}</div>{delivered && <span className="uc-badge">YA ENTREGADO</span>}</div></div>); })}</div>
          </CardBox>
          {hasSel && <CardBox className="mt-3"><SectionTitle><i className="fas fa-signature me-1"></i>Firma de Conformidad</SectionTitle><SignatureField padRef={pad} height={180} /><button className="btn btn-sm btn-outline-secondary mt-2 mb-3" onClick={() => pad.current?.clear()}>Borrar</button><div className="form-check mb-3 p-3 bg-light rounded border"><input className="form-check-input me-3" type="checkbox" style={{ width:22, height:22 }} checked={acepto} onChange={e => setAcepto(e.target.checked)} /><label className="form-check-label fw-bold">Confirmo la recepción física de los artículos seleccionados.</label></div><LoadButton busy={busy} disabled={!canFinish} onClick={finalizar} className="btn btn-success w-100 p-3 fw-bold">REGISTRAR Y FINALIZAR</LoadButton></CardBox>}
          <div className="text-center mt-3"><button className="btn btn-link text-muted" onClick={reset}>← Volver al buscador</button></div>
        </>}
      </CardBox>
    </div>
  );
}