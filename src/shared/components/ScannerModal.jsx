import { useEffect, useRef } from 'react';
import { BrowserMultiFormatReader } from '@zxing/library';
export default function ScannerModal({ show, onClose, onScan }) {
  const readerRef = useRef(null);
  useEffect(() => {
    if (!show) return;
    const reader = new BrowserMultiFormatReader(); readerRef.current = reader;
    reader.decodeFromConstraints({ video: { facingMode:'environment', width:{ ideal:1280 }, height:{ ideal:720 } } }, 'scannerVideo', (result) => { if (result) onScan(result.getText()); }).catch(e => console.error(e));
    return () => { try { reader.reset(); } catch (e) {} readerRef.current = null; };
  }, [show, onScan]);
  if (!show) return null;
  return (
    <div className="modal show d-block" tabIndex="-1" style={{ background:'rgba(0,0,0,.6)' }}>
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content bg-dark text-white">
          <div className="modal-header border-0"><h5 className="modal-title">Escanear código</h5><button type="button" className="btn-close btn-close-white" onClick={onClose}></button></div>
          <div className="modal-body p-0"><div className="scanner-wrapper"><video id="scannerVideo" muted autoPlay playsInline></video><div className="scanner-line"></div></div></div>
        </div>
      </div>
    </div>
  );
}