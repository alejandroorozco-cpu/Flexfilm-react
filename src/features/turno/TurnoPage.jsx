import { useEffect, useState } from 'react';
import { CardBox, SectionTitle, LoadButton, useToast } from '../../shared/components/ui.jsx';
import { fileToB64 } from '../../shared/utils/image.js';
import * as turnoApi from './turno.api.js';
const FOTOS = ['Rampa','Inspect','Paqueteria'];
export default function TurnoPage() {
  const toast = useToast();
  const [resp, setResp] = useState([]);
  const [turno, setTurno] = useState(''); const [saliente, setSaliente] = useState(''); const [entrante, setEntrante] = useState('');
  const [ginsOk, setGinsOk] = useState(0); const [ginsPend, setGinsPend] = useState('');
  const [incidencias, setIncidencias] = useState(''); const [tareas, setTareas] = useState(''); const [comentarios, setComentarios] = useState('');
  const [fotos, setFotos] = useState({ Rampa:null, Inspect:null, Paqueteria:null });
  const [busy, setBusy] = useState(false);
  useEffect(() => { turnoApi.getResponsables().then(r => { if (r.success) setResp(r.responsables||[]); }).catch(() => {}); }, []);
  const onFoto = async (tipo, file) => { if (!file) return; const b64 = await fileToB64(file); setFotos(p => ({ ...p, [tipo]:b64 })); toast('Foto '+tipo+' lista'); };
  async function guardar() {
    if (!turno || !saliente || !entrante) return toast('Completa Turno, Saliente y Entrante','error');
    setBusy(true);
    try { const payload = { turno, responsableSaliente:saliente, responsableEntrante:entrante, incidencias, tareasPendientes:tareas, comentarios, ginsRealizados:String(ginsOk), ginsPendientes:ginsPend, fotoRampa:fotos.Rampa, fotoInspect:fotos.Inspect, fotoPaqueteria:fotos.Paqueteria };
      const res = await turnoApi.guardar(payload); if (res.success) { toast(res.message); reset(); } else toast('Error: '+res.message,'error');
    } catch (e) { toast(e.message,'error'); } finally { setBusy(false); }
  }
  function reset() { setTurno(''); setSaliente(''); setEntrante(''); setGinsOk(0); setGinsPend(''); setIncidencias(''); setTareas(''); setComentarios(''); setFotos({ Rampa:null, Inspect:null, Paqueteria:null }); }
  return (
    <div className="view">
      <CardBox>
        <SectionTitle><i className="fas fa-user-clock me-2"></i>Información del Turno</SectionTitle>
        <div className="row g-2 mb-3">
          <div className="col-md-4"><label className="form-label">Turno Saliente</label><select className="form-select" value={turno} onChange={e => setTurno(e.target.value)}><option value="">Selecciona…</option><option value="matutino">🌅 Matutino</option><option value="vespertino">🌆 Vespertino</option><option value="nocturno">🌙 Nocturno</option></select></div>
          <div className="col-md-4"><label className="form-label">Responsable Saliente</label><select className="form-select" value={saliente} onChange={e => setSaliente(e.target.value)}><option value="">Selecciona…</option>{resp.map(r => <option key={r}>{r}</option>)}</select></div>
          <div className="col-md-4"><label className="form-label">Responsable Entrante</label><select className="form-select" value={entrante} onChange={e => setEntrante(e.target.value)}><option value="">Selecciona…</option>{resp.map(r => <option key={r}>{r}</option>)}</select></div>
        </div>
        <SectionTitle><i className="fas fa-tasks me-2"></i>Control de GINs</SectionTitle>
        <div className="row g-2 mb-3">
          <div className="col-md-4"><label className="form-label">GINs Realizados</label><div className="input-group"><button className="btn btn-outline-primary" type="button" onClick={() => setGinsOk(v => Math.max(0, v-1))}><i className="fas fa-minus"></i></button><input type="number" className="form-control text-center fw-bold" value={ginsOk} readOnly /><button className="btn btn-outline-primary" type="button" onClick={() => setGinsOk(v => v+1)}><i className="fas fa-plus"></i></button></div></div>
          <div className="col-md-8"><label className="form-label">GINs Pendientes</label><input className="form-control" placeholder="Ej: GIN-789, GIN-456" value={ginsPend} onChange={e => setGinsPend(e.target.value)} /></div>
        </div>
        <SectionTitle><i className="fas fa-clipboard-list me-2"></i>Reporte de Actividades</SectionTitle>
        <div className="row g-2 mb-3"><div className="col-md-6"><label className="form-label">Incidencias</label><textarea rows="2" className="form-control" placeholder="Sin incidencias…" value={incidencias} onChange={e => setIncidencias(e.target.value)} /></div><div className="col-md-6"><label className="form-label">Tareas Pendientes</label><textarea rows="2" className="form-control" placeholder="Sin tareas…" value={tareas} onChange={e => setTareas(e.target.value)} /></div></div>
        <div className="mb-3"><label className="form-label">Comentarios adicionales</label><textarea rows="2" className="form-control" value={comentarios} onChange={e => setComentarios(e.target.value)} /></div>
        <SectionTitle><i className="fas fa-camera me-2"></i>Evidencia Fotográfica</SectionTitle>
        <div className="row g-3 mb-4">{FOTOS.map(tipo => (<div key={tipo} className="col-md-4"><CardBox className="p-2 text-center"><div className="fw-bold mb-2 small">📸 {tipo}</div><div style={{ height:120, border:'2px dashed #cbd5e1', borderRadius:8, display:'flex', alignItems:'center', justifyContent:'center', overflow:'hidden', background:'#f8fafc', marginBottom:8 }}>{fotos[tipo] ? <img src={fotos[tipo]} style={{ width:'100%', height:'100%', objectFit:'cover' }} alt="" /> : <i className="fas fa-image fa-2x text-muted"></i>}</div><label className="btn btn-sm btn-primary w-100"><i className="fas fa-camera me-1"></i>Foto / Galería<input type="file" accept="image/*" style={{ display:'none' }} onChange={e => onFoto(tipo, e.target.files[0])} /></label></CardBox></div>))}</div>
        <LoadButton busy={busy} onClick={guardar} className="btn btn-success btn-lg w-100 fw-bold"><i className="fas fa-save me-2"></i>Guardar Pase de Turno</LoadButton>
      </CardBox>
    </div>
  );
}