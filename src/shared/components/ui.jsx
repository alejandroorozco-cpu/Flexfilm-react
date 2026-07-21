import { useToast } from '../../core/toast/ToastContext.jsx';
export function CardBox({ children, style, className = '' }) { return <div className={`card-box ${className}`} style={style}>{children}</div>; }
export function SectionTitle({ children }) { return <div className="section-title">{children}</div>; }
export function CountBadge({ children }) { return <span className="count-badge">{children}</span>; }
export function LoadButton({ busy, onClick, className = '', disabled, children, busyLabel, style }) { return (<button className={className} onClick={onClick} disabled={busy || disabled} type="button" style={style}>{busy ? <><span className="spinner-border spinner-border-sm me-1"></span>{busyLabel || '…'}</> : children}</button>); }
export function PhotoZone({ src, onClick }) { return (<div className="photo-zone" onClick={onClick}>{src ? <img src={src} style={{ width:'100%', height:'100%', objectFit:'cover' }} alt="" /> : <><i className="fas fa-camera fa-lg"></i><span>Foto</span></>}</div>); }
export function Modal({ show, onClose, headClass = '', title, children, footer, maxWidth }) {
  return (
    <div className={`modal-overlay ${show?'show':''}`} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal-card" style={maxWidth ? { maxWidth } : undefined}>
        <div className={`modal-head ${headClass}`}><div className="fw-bold">{title}</div><button className="btn btn-sm btn-light" onClick={onClose}>✕</button></div>
        <div className="modal-body-pad">{children}</div>
        {footer && <div className="modal-foot flex-wrap">{footer}</div>}
      </div>
    </div>
  );
}
export { useToast };