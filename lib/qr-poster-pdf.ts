import jsPDF from "jspdf";
import QRCode from "qrcode";
import { QrPosterFormat, slugifyTitle } from "./qr-poster-formats";

function drawVectorQr(doc: jsPDF, value: string, x: number, y: number, size: number) {
  const qr = QRCode.create(value, { errorCorrectionLevel: "H" });
  const count = qr.modules.size;
  const pad = size * 0.06;
  const cell = (size - pad * 2) / count;

  doc.setFillColor(255, 255, 255);
  doc.roundedRect(x, y, size, size, size * 0.04, size * 0.04, "F");
  doc.setDrawColor(201, 147, 53);
  doc.setLineWidth(size * 0.008);
  doc.roundedRect(x, y, size, size, size * 0.04, size * 0.04, "S");

  doc.setFillColor(10, 37, 29);
  for (let r = 0; r < count; r++) {
    for (let c = 0; c < count; c++) {
      if (qr.modules.get(r, c)) {
        doc.rect(x + pad + c * cell, y + pad + r * cell, cell + 0.03, cell + 0.03, "F");
      }
    }
  }
}

export function downloadQrPosterPdf(value: string, title: string, fmt: QrPosterFormat) {
  const W = fmt.widthMm;
  const H = fmt.heightMm;
  const u = Math.min(W, H); // responsive scale unit
  const doc = new jsPDF({ orientation: fmt.orientation, unit: "mm", format: [W, H] });

  // Full-bleed executive deep emerald background + gold border frame
  doc.setFillColor(10, 37, 29);
  doc.rect(0, 0, W, H, "F");
  doc.setDrawColor(201, 147, 53);
  doc.setLineWidth(u * 0.008);
  doc.rect(u * 0.035, u * 0.035, W - u * 0.07, H - u * 0.07, "S");

  if (fmt.orientation === "portrait") {
    doc.setTextColor(201, 147, 53);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(u * 0.14);
    doc.text("JAMIA MOSQUE NAIROBI", W / 2, H * 0.095, { align: "center" });

    doc.setTextColor(226, 232, 240);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(u * 0.07);
    doc.text("OFFICIAL VERIFIED DONATION DRIVE", W / 2, H * 0.13, { align: "center" });

    const qrSize = Math.min(W * 0.76, H * 0.50);
    const qrX = (W - qrSize) / 2;
    const qrY = H * 0.175;
    drawVectorQr(doc, value, qrX, qrY, qrSize);

    const textStart = qrY + qrSize + H * 0.055;
    doc.setTextColor(201, 147, 53);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(u * 0.085);
    doc.text("SCAN TO DONATE TO", W / 2, textStart, { align: "center" });

    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(u * 0.125);
    const wrapped = doc.splitTextToSize(title, W * 0.82);
    doc.text(wrapped.slice(0, 3), W / 2, textStart + H * 0.045, { align: "center", lineHeightFactor: 1.25 });

    doc.setTextColor(180, 198, 190);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(u * 0.058);
    doc.text("Scan with your phone camera • Opens Jamia Mosque App or Google Play", W / 2, H * 0.915, { align: "center" });
    doc.setTextColor(201, 147, 53);
    doc.text("portal.jamiamosque.co.ke", W / 2, H * 0.945, { align: "center" });
  } else {
    const qrSize = H * 0.74;
    const qrX = W * 0.07;
    const qrY = (H - qrSize) / 2;
    drawVectorQr(doc, value, qrX, qrY, qrSize);

    const tx = qrX + qrSize + W * 0.06;
    const maxW = W - tx - W * 0.06;
    doc.setTextColor(201, 147, 53);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(u * 0.13);
    doc.text("JAMIA MOSQUE NAIROBI", tx, H * 0.23);

    doc.setTextColor(201, 147, 53);
    doc.setFontSize(u * 0.095);
    doc.text("SCAN TO DONATE TO", tx, H * 0.36);

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(u * 0.155);
    const wrapped = doc.splitTextToSize(title, maxW);
    doc.text(wrapped.slice(0, 3), tx, H * 0.48, { lineHeightFactor: 1.2 });

    doc.setTextColor(180, 198, 190);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(u * 0.07);
    doc.text("Point your camera at the QR code • M-Pesa & Cash Pledge", tx, H * 0.80);
    doc.setTextColor(201, 147, 53);
    doc.text("portal.jamiamosque.co.ke", tx, H * 0.88);
  }

  doc.save(`jmc-qr-${slugifyTitle(title)}-${fmt.id}.pdf`);
}
