import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
export default function InventarioSearch() {
  const [term, setTerm] = useState('');
  const navigate = useNavigate();
  const go = () => { if (term.trim()) navigate('/stock', { state: { term: term.trim(), target: '/stock', ts: Date.now() }, replace: true }); };
  return (
    <div className="input-group">
      <input className="form-control" placeholder="Código, ubicación…" value={term} onChange={e => setTerm(e.target.value)} onKeyPress={e => e.key==='Enter' && go()} style={{ borderRadius:'10px 0 0 10px' }} />
      <button className="btn btn-dark" onClick={go} style={{ borderRadius:'0 10px 10px 0' }}><i className="fas fa-search"></i></button>
    </div>
  );
}