import { NavLink } from 'react-router-dom';
import { useCacheStatus } from '../core/cache/CacheStatusContext.jsx';
import { useAuth } from '../core/auth/AuthContext.jsx';
import { LOGO_URL } from '../core/config/constants.js';
import { ROUTES } from '../app/routes.jsx';

export default function Sidebar({ open, onClose }) {
  const { status, label, forceRefresh } = useCacheStatus();
  const { user } = useAuth();
  const cls = (m) => `cache-status ${status[m]==='ok'?'cache-ok':status[m]==='stale'?'cache-stale':'cache-loading'}`;
  const sections = [...new Set(ROUTES.map(r => r.section))];
  return (
    <>
      <div className={`sidebar-overlay ${open?'show':''}`} onClick={onClose}></div>
      <nav id="sidebar" className={open?'open':''}>
        <div className="sidebar-logo"><img src={LOGO_URL} alt="Logo" /><div><div style={{ fontWeight:800, fontSize:'.9rem' }}>FLEXFILM</div><span className="erp-badge">ERP</span></div></div>
        {sections.map((sec, i) => (
          <div key={sec}>
            {i > 0 && <hr className="nav-divider" />}
            <div className="sidebar-section" style={i===0?{ marginTop:12 }:undefined}>{sec}</div>
            {ROUTES.filter(r => r.section === sec).map(r => (
              <NavLink key={r.path} to={r.path} className={({ isActive }) => `nav-item ${isActive?'active':''}`} onClick={onClose}>
                <div className="nav-icon"><i className={`fas ${r.icon}`}></i></div>{r.title}
              </NavLink>
            ))}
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