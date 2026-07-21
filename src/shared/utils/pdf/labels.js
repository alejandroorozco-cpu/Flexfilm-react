import { jsPDF } from 'jspdf';
import QRCode from 'qrcode';
import JsBarcode from 'jsbarcode';
import { api } from '../../../core/api/client.js';
import { GAS_URL } from '../../../core/config/constants.js';
import { fmtLabelDate } from '../format.js';
function wrapTextCanvas(ctx, text, maxPxWidth, maxLines) { if (!text) return ['']; const words = text.split(' '); const lines = []; let cur = ''; for (const w of words) { const test = cur ? cur+' '+w : w; if (ctx.measureText(test).width > maxPxWidth && cur) { lines.push(cur); cur = w; if (lines.length >= maxLines) break; } else cur = test; } if (cur && lines.length < maxLines) lines.push(cur); return lines.length ? lines : ['']; }
const generateQRDataURL = (text) => QRCode.toDataURL(text, { width:200, margin:1, errorCorrectionLevel:'M' }).catch(() => null);
const generateStockQRDataURL = (code) => generateQRDataURL(GAS_URL + '?stock=' + encodeURIComponent(code));
function generateBarcodeImage(code, targetW, targetH) { return new Promise(resolve => { try { const cv = document.createElement('canvas'); JsBarcode(cv, code, { format:'CODE128', width:2.5, height:Math.round(targetH*0.85), displayValue:false, margin:2, background:'#ffffff', lineColor:'#000000' }); const out = document.createElement('canvas'); out.width = targetW; out.height = Math.round(cv.height*(targetW/cv.width)); out.getContext('2d').drawImage(cv, 0, 0, out.width, out.height); const img = new Image(); img.onload = () => resolve(img); img.onerror = () => resolve(null); img.src = out.toDataURL('image/png'); } catch (e) { resolve(null); } }); }
function fitFs(ctx, text, maxW, maxSize, bold) { let fs = maxSize; while (fs >= 5) { ctx.font = `${bold?'bold ':' '}${fs}px Helvetica,Arial,sans-serif`; if (ctx.measureText(text).width <= maxW) return fs; fs -= 0.5; } return 5; }
function loadImg(src) { return new Promise(res => { if (!src) return res(null); const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; }); }
let _logoCache = null;
async function getLogoImg() { if (_logoCache) return _logoCache; try { const res = await api('getLogo'); if (!res?.success || !res.dataUrl) return null; _logoCache = await loadImg(res.dataUrl); return _logoCache; } catch (e) { return null; } }
function drawLabel(ctx, x, y, w, h, item, logoImg, stockQrImg, barcodeImg) {
  ctx.save(); ctx.fillStyle = '#fff'; ctx.fillRect(x, y, w, h);
  const pad = w*0.035, iw = w-pad*2, cx = x+w/2;
  const zh = { hdr:0.16, po:0.10, rcv:0.10, usr:0.10, loc:0.10, cod:0.14, bot:0.30 };
  let zy = y; const zs = {}; for (const k of ['hdr','po','rcv','usr','loc','cod','bot']) { zs[k] = zy; zy += zh[k]*h; }
  const hh = zh.hdr*h, titleStr = 'FLEX AMERICAS';
  const titleFs = fitFs(ctx, titleStr, iw*0.68, hh*0.68, true);
  ctx.font = `bold ${titleFs}px Helvetica,Arial,sans-serif`;
  const titleW = ctx.measureText(titleStr).width;
  const logoSz = Math.min(hh*0.80, titleFs*1.05), gap = logoSz*0.28;
  const blockW = logoSz+gap+titleW, hMidY = zs.hdr+hh/2;
  if (logoImg) { try { ctx.drawImage(logoImg, cx-blockW/2, hMidY-logoSz/2, logoSz, logoSz); } catch (e) {} }
  ctx.fillStyle = '#000'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.font = `bold ${titleFs}px Helvetica,Arial,sans-serif`; ctx.fillText(titleStr, cx-blockW/2+logoSz+gap, hMidY);
  const qrZoneH = (y+h)-zs.po-pad*0.5, qrZoneW = w*0.26, qrSz = Math.min(qrZoneW-pad, qrZoneH), qrX = x+(qrZoneW-qrSz)/2, qrY = zs.po+(qrZoneH-qrSz)/2;
  const textStartX = x+qrZoneW+pad*0.3, textAvailW = (x+w-pad)-textStartX, textCx = textStartX+textAvailW/2;
  function row(text, zone, bold2, underline) { const rh = zh[zone]*h; const fs = fitFs(ctx, text, textAvailW, rh*0.72, bold2); ctx.font = `${bold2?'bold ':' '}${fs}px Helvetica,Arial,sans-serif`; ctx.fillStyle = '#000'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const ry = zs[zone]+rh/2; ctx.fillText(text, textCx, ry); if (underline) { const tw = ctx.measureText(text).width; ctx.beginPath(); ctx.moveTo(textCx-tw/2, ry+fs*0.55); ctx.lineTo(textCx+tw/2, ry+fs*0.55); ctx.lineWidth = 0.6; ctx.stroke(); } }
  row(`PO:${item.po||''}        GIN:${item.gin||''}`, 'po', false, false);
  row(`RECEIVED ON: ${fmtLabelDate(item.fechaFactura||item.date||'')}`, 'rcv', false, false);
  row(`USER: ${item.user||''}`, 'usr', false, false);
  row(`LOCATION: ${item.ubicacion||item.location||''}`, 'loc', true, true);
  const codRh = zh.cod*h, codFs = fitFs(ctx, item.code||'', textAvailW, codRh*0.80, true);
  ctx.font = `bold ${codFs}px Helvetica,Arial,sans-serif`; ctx.fillStyle = '#000'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(item.code||'', textCx, zs.cod+codRh/2);
  const botY = zs.bot, botH = zh.bot*h, bcH = botH*0.35, bcW = textAvailW, bcX = textStartX, bcY = botY+botH*0.03;
  if (barcodeImg) { try { ctx.drawImage(barcodeImg, bcX, bcY, bcW, bcH); } catch (e) {} }
  const descY0 = bcY+bcH+botH*0.04, descH = (y+h)-descY0-pad*0.2, lineH = descH/2;
  let dfs = Math.max(lineH*0.80, 8); ctx.font = `${dfs}px Helvetica,Arial,sans-serif`;
  const descLines = wrapTextCanvas(ctx, item.description||'', textAvailW, 2), dlh = dfs*1.20, totalDH = descLines.length*dlh;
  let dy = descY0+(descH-totalDH)/2+dfs*0.75; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = '#000';
  descLines.forEach(l => { ctx.save(); ctx.beginPath(); ctx.rect(textStartX, dy-dfs*1.1, textAvailW, dfs*1.4); ctx.clip(); ctx.fillText(l, textStartX+textAvailW/2, dy); ctx.restore(); dy += dlh; });
  if (stockQrImg) { try { ctx.drawImage(stockQrImg, qrX, qrY, qrSz, qrSz); } catch (e) {} }
  ctx.restore();
}
export async function buildLabelPDFs(data) {
  const grupos = { SENCILLA:[], DOBLE:[], TRIPLE:[] };
  data.forEach(r => { const t = (r.imprimir||'SENCILLA').toUpperCase(); if (grupos[t]) { const pages = Math.max(1, parseInt(r.copies||1)); for (let i = 0; i < pages; i++) grupos[t].push({ ...r }); } });
  const logoImg = await getLogoImg(); const pdfFiles = {};
  for (const tipo of ['SENCILLA','DOBLE','TRIPLE']) {
    const items = grupos[tipo]; if (!items.length) continue;
    let doc, PW, PH;
    if (tipo === 'SENCILLA') { doc = new jsPDF({ orientation:'landscape', unit:'mm', format:'letter' }); PW = 279; PH = 216; }
    else { doc = new jsPDF({ orientation:'portrait', unit:'mm', format:'letter' }); PW = 216; PH = 279; }
    const DPI = 3.78, slotsPerPage = tipo==='SENCILLA'?1:tipo==='DOBLE'?2:3, gapMM = tipo==='TRIPLE'?3:4, MG = 8;
    const labelH = (PH-MG*2-(slotsPerPage-1)*gapMM)/slotsPerPage, labelW = PW-MG*2;
    for (let idx = 0; idx < items.length; idx++) {
      if (idx > 0) doc.addPage();
      const it = items[idx];
      const cv = document.createElement('canvas'); cv.width = Math.round(PW*DPI); cv.height = Math.round(PH*DPI);
      const ctx = cv.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height);
      const stockQrImg = it.code ? await loadImg(await generateStockQRDataURL(it.code)) : null;
      const bcTargetW = Math.round(labelW*DPI*0.70), bcTargetH = Math.round(labelH*DPI*0.22);
      const barcodeImg = it.code ? await generateBarcodeImage(it.code, bcTargetW, bcTargetH) : null;
      for (let s = 0; s < slotsPerPage; s++) { const lx = MG*DPI, ly = (MG+(s*(labelH+gapMM)))*DPI; drawLabel(ctx, lx, ly, labelW*DPI, labelH*DPI, it, logoImg, stockQrImg, barcodeImg); }
      doc.addImage(cv.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, PW, PH);
    }
    pdfFiles[tipo] = doc.output('datauristring').split(',')[1];
  }
  return pdfFiles;
}
export function openBase64PDF(b64) { const bytes = atob(b64), arr = new Uint8Array(bytes.length); for (let i = 0; i < bytes.length; i++) arr[i] = bytes.charCodeAt(i); window.open(URL.createObjectURL(new Blob([arr], { type:'application/pdf' })), '_blank'); }