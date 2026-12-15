import QRCode from "qrcode";
import { QrPosterFormat, slugifyTitle } from "./qr-poster-formats";

const escXml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function wrapLines(text: string, maxChars: number): string[] {
  const words = (text || "").split(/\s+/);
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    if ((cur + " " + w).trim().length > maxChars && cur) {
      lines.push(cur);
      cur = w;
    } else {
      cur = (cur + " " + w).trim();
    }
  }
  if (cur) lines.push(cur);
  return lines.slice(0, 3);
}

export function buildQrPosterSvg(value: string, title: string, fmt: QrPosterFormat): string {
  const scale = 10;
  const W = Math.round(fmt.widthMm * scale);
  const H = Math.round(fmt.heightMm * scale);
  const u = Math.min(W, H);
  const qr = QRCode.create(value, { errorCorrectionLevel: "H" });
  const count = qr.modules.size;
  const isPortrait = fmt.orientation === "portrait";

  const qrSize = isPortrait ? Math.min(W * 0.76, H * 0.5) : H * 0.74;
  const qrX = isPortrait ? (W - qrSize) / 2 : W * 0.07;
  const qrY = isPortrait ? H * 0.175 : (H - qrSize) / 2;
  const pad = qrSize * 0.06;
  const cell = (qrSize - pad * 2) / count;

  let pathD = "";
  for (let r = 0; r < count; r++) {
    for (let c = 0; c < count; c++) {
      if (qr.modules.get(r, c)) {
        const x = (qrX + pad + c * cell).toFixed(2);
        const y = (qrY + pad + r * cell).toFixed(2);
        const s = (cell + 0.15).toFixed(2);
        pathD += `M${x} ${y}h${s}v${s}h-${s}z`;
      }
    }
  }

  const lines = wrapLines(title, isPortrait ? 28 : 26);
  const textBlock = isPortrait
    ? `<text x="${W / 2}" y="${H * 0.095}" text-anchor="middle" fill="#C99335" font-size="${u * 0.052}" font-weight="800" letter-spacing="4">JAMIA MOSQUE NAIROBI</text>
       <text x="${W / 2}" y="${H * 0.132}" text-anchor="middle" fill="#E2E8F0" font-size="${u * 0.025}" font-weight="600" letter-spacing="3">OFFICIAL VERIFIED DONATION DRIVE</text>
       <text x="${W / 2}" y="${qrY + qrSize + H * 0.055}" text-anchor="middle" fill="#C99335" font-size="${u * 0.032}" font-weight="800" letter-spacing="3">SCAN TO DONATE TO</text>
       ${lines.map((ln, i) => `<text x="${W / 2}" y="${qrY + qrSize + H * 0.105 + i * u * 0.055}" text-anchor="middle" fill="#FFFFFF" font-size="${u * 0.046}" font-weight="800">${escXml(ln)}</text>`).join("")}
       <text x="${W / 2}" y="${H * 0.915}" text-anchor="middle" fill="#B4C6BE" font-size="${u * 0.022}">Scan with your phone camera • Opens Jamia Mosque App or Google Play</text>
       <text x="${W / 2}" y="${H * 0.945}" text-anchor="middle" fill="#C99335" font-size="${u * 0.024}" font-weight="700">portal.jamiamosque.co.ke</text>`
    : (() => {
        const tx = qrX + qrSize + W * 0.06;
        return `<text x="${tx}" y="${H * 0.23}" fill="#C99335" font-size="${u * 0.05}" font-weight="800" letter-spacing="3">JAMIA MOSQUE NAIROBI</text>
        <text x="${tx}" y="${H * 0.36}" fill="#C99335" font-size="${u * 0.036}" font-weight="800" letter-spacing="3">SCAN TO DONATE TO</text>
        ${lines.map((ln, i) => `<text x="${tx}" y="${H * 0.48 + i * u * 0.07}" fill="#FFFFFF" font-size="${u * 0.058}" font-weight="800">${escXml(ln)}</text>`).join("")}
        <text x="${tx}" y="${H * 0.80}" fill="#B4C6BE" font-size="${u * 0.027}">Point your camera at the QR code • M-Pesa &amp; Cash Pledge</text>
        <text x="${tx}" y="${H * 0.88}" fill="#C99335" font-size="${u * 0.029}" font-weight="700">portal.jamiamosque.co.ke</text>`;
      })();

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="system-ui, -apple-system, Segoe UI, Helvetica, Arial, sans-serif">
  <rect width="${W}" height="${H}" fill="#0A251D"/>
  <rect x="${u * 0.035}" y="${u * 0.035}" width="${W - u * 0.07}" height="${H - u * 0.07}" fill="none" stroke="#C99335" stroke-width="${u * 0.008}" rx="${u * 0.02}"/>
  <rect x="${qrX}" y="${qrY}" width="${qrSize}" height="${qrSize}" rx="${qrSize * 0.04}" fill="#FFFFFF" stroke="#C99335" stroke-width="${qrSize * 0.008}"/>
  <path d="${pathD}" fill="#0A251D"/>
  ${textBlock}
</svg>`;
}

export function downloadQrPosterSvg(value: string, title: string, fmt: QrPosterFormat) {
  const svg = buildQrPosterSvg(value, title, fmt);
  const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `jmc-qr-${slugifyTitle(title)}-${fmt.id}.svg`;
  a.click();
  URL.revokeObjectURL(url);
}

export async function downloadQrPosterPng4k(value: string, title: string, fmt: QrPosterFormat) {
  const svg = buildQrPosterSvg(value, title, fmt);
  const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml;charset=utf-8" }));
  const img = new Image();
  await new Promise<void>((res, rej) => { img.onload = () => res(); img.onerror = rej; img.src = url; });
  const maxDim = 3600;
  const ratio = fmt.widthMm / fmt.heightMm;
  const cw = ratio >= 1 ? maxDim : Math.round(maxDim * ratio);
  const ch = ratio >= 1 ? Math.round(maxDim / ratio) : maxDim;
  const canvas = document.createElement("canvas");
  canvas.width = cw;
  canvas.height = ch;
  canvas.getContext("2d")?.drawImage(img, 0, 0, cw, ch);
  URL.revokeObjectURL(url);
  const a = document.createElement("a");
  a.href = canvas.toDataURL("image/png");
  a.download = `jmc-qr-${slugifyTitle(title)}-${fmt.id}-4k.png`;
  a.click();
}
