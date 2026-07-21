import { useLocation } from 'react-router-dom';
import { useAuth } from '../core/auth/AuthContext.jsx';
import { byPath } from '../app/routes.jsx';

export default function Topbar({ onMenu, search }) {
  const { pathname } = useLocation();
  const { user } = useAuth();
  const title = byPath(pathname)?.title || 'FlexFilm ERP';
  return (
    <div className="topbar">
      <button id="btnMenuMobile" onClick={onMenu}><i className="fas fa-bars"></i></button>
      <div className="topbar-title">{title}</div>
      <div style={{ maxWidth:320, flex:1, display:search?'block':'none' }}>{search}</div>
      <div className="topbar-user">{user?.name}</div>
    </div>
  );
}