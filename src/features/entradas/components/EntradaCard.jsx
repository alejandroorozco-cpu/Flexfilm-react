import { buscarUbicacionPorCodigo } from '../../../core/cache/clientCache.js';
export default function EntradaCard({ index, item, selected, photo, onToggle, onChange, onCamera, onSuggest }) {
  const locSugerida = buscarUbicacionPorCodigo(item.code);
  return (
    <div className={`item-card ${selected?'selected':''}`}>
      <div className="d-flex align-items-start gap-2 mb-1">
        <input type="checkbox" style={{ width:20, height:20, accentColor:'var(--brand)', marginTop:3, flexShrink:0 }} checked={selected} onChange={e => onToggle(index, e.target.checked)} />
        <div style={{ flex:1, minWidth:0 }}>
          <div className="d-flex align-items-center gap-2 flex-wrap mb-1">
            <span style={{ fontSize:'.65rem', color:'#94a3b8', fontWeight:600, background:'#f1f5f9', borderRadius:4, padding:'1px 5px' }}>#{index+1}</span>
            <span className="code-badge">{item.code}</span>
            <span className="meta-chip">PR: {item.pr}</span>
            <span className="meta-chip">User: {item.user}</span>
            <span className="meta-chip" style={{ background:'#e8f5e9', color:'#1b5e20' }}>${item.unitPrice}</span>
          </div>
          <div className="desc-text"><a href={`https://www.google.com/search?q=${encodeURIComponent(item.description)}`} target="_blank" rel="noreferrer" style={{ textDecoration:'none', color:'inherit' }}><i className="fas fa-search" style={{ color:'var(--brand)', fontSize:'0.85em', marginRight:4 }}></i>{item.description}</a></div>
        </div>
        <button className={`cam-btn ${photo?'active':''}`} onClick={() => onCamera(index)} type="button"><i className="fas fa-camera"></i></button>
      </div>
      <div className="fields-grid">
        <div><label className="form-label">Cantidad</label><input type="number" className="form-control" value={item.qty} min="1" onChange={e => onChange(index, 'qty', e.target.value)} /></div>
        <div><label className="form-label">UOM</label><input type="text" className="form-control readonly-field" value={item.uom} readOnly /></div>
        <div><label className="form-label">Ubicación</label><input type="text" className="form-control uppercase-input" placeholder="Loc…" value={item.ubicacion||''} onChange={e => onChange(index, 'ubicacion', e.target.value)} />{locSugerida && !item.ubicacion && <div className="loc-suggest" onClick={() => onSuggest(index, locSugerida)}>💡 Sugerida: {locSugerida}</div>}</div>
        <div><label className="form-label">Imprimir</label><select className="form-select" value={item.imprimir||'SENCILLA'} onChange={e => onChange(index, 'imprimir', e.target.value)}><option value="SENCILLA">Sencilla</option><option value="DOBLE">Doble</option><option value="TRIPLE">Triple</option><option value="NO">No</option></select></div>
        <div><label className="form-label">Copias</label><input type="number" className="form-control" value={item.copies||1} min="1" onChange={e => onChange(index, 'copies', e.target.value)} /></div>
      </div>
    </div>
  );
}