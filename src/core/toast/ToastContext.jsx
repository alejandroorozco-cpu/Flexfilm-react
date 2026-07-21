import { createContext, useContext, useState, useCallback, useRef } from 'react';
const ToastContext = createContext(null);
export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null); const timer = useRef(null);
  const show = useCallback((msg, type = 'success') => { setToast({ msg, type, id: Date.now() }); clearTimeout(timer.current); timer.current = setTimeout(() => setToast(null), 3800); }, []);
  return (
    <ToastContext.Provider value={show}>
      {children}
      {toast && (<div className="toast-wrap" style={{ display:'block' }}><div className={`toast-inner toast-${toast.type}`}><i className={`fas ${toast.type==='error'?'fa-times-circle':toast.type==='info'?'fa-info-circle':'fa-check-circle'} fa-lg`}></i><span>{toast.msg}</span></div></div>)}
    </ToastContext.Provider>
  );
}
export const useToast = () => useContext(ToastContext);