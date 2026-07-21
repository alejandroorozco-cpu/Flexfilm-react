import { useState } from 'react';
import { useAuth } from '../../core/auth/AuthContext.jsx';
import { useToast } from '../../core/toast/ToastContext.jsx';
import { LoadButton } from '../../shared/components/ui.jsx';
import { LOGO_URL } from '../../core/config/constants.js';
export default function LoginPage() {
  const { login } = useAuth(); const toast = useToast();
  const [email, setEmail] = useState(''); const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState({ type:'info', text:'Ingresa con tu correo @flexfilm.com para acceder a todos los módulos.' });
  const handle = async () => { if (!email.trim()) { toast('Ingresa un correo','error'); return; } setBusy(true); try { await login(email.trim()); } catch (e) { setMsg({ type:'danger', text:e.message }); } finally { setBusy(false); } };
  return (
    <div id="loginScreen">
      <div className="login-card">
        <div className="login-logo"><img src={LOGO_URL} alt="FlexFilm" /><h4 className="mt-2 mb-0 fw-bold" style={{ color:'#0f172a' }}>FlexFilm ERP</h4><small className="text-muted">Sistema Integrado de Almacén</small></div>
        <div className={`alert alert-${msg.type} py-2 mb-3`} style={{ fontSize:'.82rem' }}>{msg.text}</div>
        <label className="form-label">Correo Corporativo</label>
        <input type="email" className="form-control mb-3" placeholder="usuario@flexfilm.com" value={email} onChange={e => setEmail(e.target.value)} onKeyPress={e => e.key==='Enter' && handle()} />
        <LoadButton busy={busy} onClick={handle} className="btn btn-primary w-100 fw-bold"><i className="fas fa-sign-in-alt me-2"></i>Ingresar</LoadButton>
        <hr className="divider mt-3" />
        <div className="text-center"><small className="text-muted">Acceso exclusivo para personal FlexFilm</small></div>
      </div>
    </div>
  );
}