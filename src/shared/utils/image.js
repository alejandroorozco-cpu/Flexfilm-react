export function compressImage(file, max = 800, quality = 0.45) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (ev) => { const b64 = ev.target.result; const img = new Image(); img.src = b64;
      img.onload = () => { let w = img.width, h = img.height; if (w > max || h > max) { if (w > h) { h = Math.round(h*max/w); w = max; } else { w = Math.round(w*max/h); h = max; } }
        const cv = document.createElement('canvas'); cv.width = w; cv.height = h; cv.getContext('2d').drawImage(img, 0, 0, w, h);
        let compressed = cv.toDataURL('image/jpeg', quality); if (Math.round(compressed.length*0.75/1024) > 600) compressed = cv.toDataURL('image/jpeg', 0.3); resolve(compressed); };
      img.onerror = () => resolve(b64); };
    reader.onerror = () => reject(new Error('Error leyendo imagen')); reader.readAsDataURL(file);
  });
}
export const fileToB64 = (file) => new Promise((res, rej) => { const r = new FileReader(); r.readAsDataURL(file); r.onload = () => res(r.result); r.onerror = rej; });