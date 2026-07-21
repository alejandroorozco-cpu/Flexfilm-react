import { useNav } from '../core/navigation/NavContext.jsx';
import { useAuth } from '../core/auth/AuthContext.jsx';
import { VIEW_TITLES } from '../core/config/constants.js';
export default function Topbar({ onMenu, search }) {
  const { view } = useNav(); const { user } = useAuth();
  return (
    <div className="topbar">
      <button id="btnMenuMobile" onClick={onMenu}><i className="fas fa-bars"></i></button>
      <div className="topbar-title">{VIEW_TITLES[view] || view}</div>
      <div style={{ maxWidth:320, flex:1, display:search?'block':'none' }}>{search}</div>
      <div className="topbar-user">{user?.name}</div>
    </div>
  );
}