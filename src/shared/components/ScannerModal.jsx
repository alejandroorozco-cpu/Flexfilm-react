import { useEffect, useRef, useState } from 'react';
// Escáner NATIVO del dispositivo, SIN librerías:
//  - Usa la cámara nativa vía <input capture="environment">
//  - Decodifica con la API del navegador BarcodeDetector (Chromium/Edge/Android)
//  - Si el navegador NO la tiene, degrada a entrada manual / lector físico (nunca rompe)
const FORMATS = ['qr_code','code_128','code_39','code_93','ean_13','ean_8','itf','codabar','upc_a','upc_e','data_matrix','pdf417','aztec'];

export default function ScannerModal({ show, onClose, onScan }) {
  const fileRef = useRef(null);
  const [manual, setManual] = useState('');
  const [hasDetector, setHasDetector] = useState(false);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (show) {
      setManual(''); setMsg(''); setBusy(false);
      setHasDetector(typeof window !== 'undefined' && 'BarcodeDetector' in window);
    }
  }, [show]);

  const onFile = async (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    if (!('BarcodeDetector' in window)) { setMsg('Este navegador no lee códigos de imagen. Escribe el código abajo o usa un lector físico.'); return; }
    setBusy(true); setMsg('');
    try {
      const img = await createImageBitmap(file);
      const detector = new BarcodeDetector({ formats: FORMATS });
      const codes = await detector.detect(img);
      if (codes && codes.length) { onScan(codes[0].rawValue); }
      else { setMsg('No se detectó ningún código en la foto. Acerca más, mejora la luz, o escríbelo abajo.'); }
    } catch (err) { setMsg('No se pudo leer la imagen: ' + (err && err.message ? err.message : err)); }
    finally { setBusy(false); }
  };

  const submitManual = () => { const t = manual.trim(); if (t) onScan(t); };

  if (!show) return null;
  return (
    <div className="modal show d-block" tabIndex="-1" style={{ background:'rgba(0,0,0,.6)' }} onClick={(ev) => { if (ev.target === ev.currentTarget) onClose(); }}>
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content bg-dark text-white">
          <div className="modal-header border-0"><h5 className="modal-title"><i className="fas fa-qrcode me-2"></i>Escanear código</h5><button type="button" className="btn-close btn-close-white" onClick={onClose}></button></div>
          <div className="modal-body">
            <input ref={fileRef} type="file" accept="image/*" capture="environment" style={{ display:'none' }} onChange={onFile} />
            {hasDetector ? (
              <>
                <p className="text-center text-white-50 small mb-3">Se abrirá la cámara de tu dispositivo. Enfoca el código y captura.</p>
                <button type="button" className="btn btn-light w-100 fw-bold mb-2" onClick={() => fileRef.current && fileRef.current.click()} disabled={busy}>
                  {busy ? <><span className="spinner-border spinner-border-sm me-2"></span>Procesando…</> : <><i className="fas fa-camera me-2"></i>Abrir cámara / Escanear</>}
                </button>
              </>
            ) : (
              <div className="alert alert-warning py-2 small mb-3"><i className="fas fa-info-circle me-1"></i>Tu navegador no admite escaneo automático de imagen. Usa un lector físico o escribe el código abajo.</div>
            )}
            {msg && <div className="alert alert-warning py-2 small mb-3">{msg}</div>}
            <div className="mt-2">
              <label className="form-label text-white-50 small mb-1">O escribe / pega el código (también recibe lectores físicos):</label>
              <div className="input-group">
                <input className="form-control" value={manual} onChange={e => setManual(e.target.value)} onKeyPress={e => { if (e.key === 'Enter') submitManual(); }} placeholder="Código…" autoFocus />
                <button type="button" className="btn btn-primary" disabled={!manual.trim()} onClick={submitManual}>Aceptar</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}