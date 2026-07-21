import { useNav } from '../core/navigation/NavContext.jsx';
import { useCacheStatus } from '../core/cache/CacheStatusContext.jsx';
import { useAuth } from '../core/auth/AuthContext.jsx';
import { LOGO_URL } from '../core/config/constants.js';
const SECTIONS = [
  { title:'Entradas', items:[{ id:'registro', icon:'fa-edit', label:'Registro de Entradas' },{ id:'consulta', icon:'fa-search', label:'Consultar Historial' }] },
  { title:'Inventario', items:[{ id:'inventario', icon:'fa-boxes', label:'Control de Stock' }] },
  { title:'Gestión GIN', items:[{ id:'gin', icon:'fa-clock', label:'Pendientes GIN' }] },
  { title:'Gestion', items:[{ id:'responsiva', icon:'fa-file-signature', label:'Carta Responsiva' },{ id:'uniformes', icon:'fa-tshirt', label:'Entrega de Uniformes' },{ id:'turno', icon:'fa-exchange-alt', label:'Cambio de Turno' }] }
];
export default function Sidebar({ open, onClose }) {
  const { view, switchView } = useNav();
  const { status, label, forceRefresh } = useCacheStatus();
  const { user } = useAuth();
  const cls = (m) => `cache-status ${status[m]==='ok'?'cache-ok':status[m]==='stale'?'cache-stale':'cache-loading'}`;
  return (
    <>
      <div className={`sidebar-overlay ${open?'show':''}`} onClick={onClose}></div>
      <nav id="sidebar" className={open?'open':''}>
        <div className="sidebar-logo"><img src={LOGO_URL} alt="Logo" /><div><div style={{ fontWeight:800, fontSize:'.9rem' }}>FLEXFILM</div><span className="erp-badge">ERP</span></div></div>
        {SECTIONS.map((sec, i) => (
          <div key={i}>
            {i > 0 && <hr className="nav-divider" />}
            <div className="sidebar-section" style={i===0?{ marginTop:12 }:undefined}>{sec.title}</div>
            {sec.items.map(it => (<button key={it.id} className={`nav-item ${view===it.id?'active':''}`} onClick={() => { switchView(it.id); onClose(); }}><div className="nav-icon"><i className={`fas ${it.icon}`}></i></div>{it.label}</button>))}
          </div>
        ))}
        <div className="sidebar-footer">
          Alejandro Systems © 2026<br /><small style={{ color:'#64748b' }}>{user?.email}</small><br />
          <div style={{ marginTop:6, fontSize:'.65rem' }}>
            <span className={cls('Entradas')}>{label('Entradas')}</span>
            <span className={cls('Inv')}>{label('Inv')}</span>
            <span className={cls('PO')}>{label('PO')}</span>
            <button onClick={forceRefresh} style={{ background:'none', border:'none', color:'#64748b', fontSize:'.65rem', cursor:'pointer', marginLeft:4 }} title="Actualizar caché"><i className="fas fa-sync"></i></button>
          </div>
        </div>
      </nav>
    </>
  );
}