import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
export default function RegistroSearch() {
  const [po, setPo] = useState('');
  const navigate = useNavigate();
  const go = () => { if (po.trim()) navigate('/registro', { state: { po: po.trim(), target: '/registro', ts: Date.now() }, replace: true }); };
  return (
    <div className="input-group">
      <input type="text" className="form-control uppercase-input" placeholder="Buscar PO…" value={po} onChange={e => setPo(e.target.value)} onKeyPress={e => e.key==='Enter' && go()} style={{ borderRadius:'10px 0 0 10px' }} />
      <button className="btn btn-primary" onClick={go} style={{ borderRadius:'0 10px 10px 0' }}><i className="fas fa-search"></i></button>
    </div>
  );
}