import { useEffect, useRef } from 'react';
import SignaturePad from 'signature_pad';
export default function SignatureField({ padRef, height = 160 }) {
  const canvasRef = useRef(null);
  useEffect(() => {
    const c = canvasRef.current; if (!c) return;
    const r = Math.max(window.devicePixelRatio || 1, 1);
    c.width = c.offsetWidth * r; c.height = c.offsetHeight * r; c.getContext('2d').scale(r, r);
    const pad = new SignaturePad(c, { backgroundColor: 'white' }); padRef.current = pad;
    return () => { try { pad.off(); } catch (e) {} };
  }, [padRef]);
  return <canvas ref={canvasRef} style={{ width:'100%', height, border:'2px dashed #cbd5e1', borderRadius:8, background:'#fff', display:'block' }} />;
}