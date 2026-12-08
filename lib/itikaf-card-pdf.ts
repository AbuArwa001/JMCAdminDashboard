import jsPDF from "jspdf";
import { ItikafRegistration } from "@/lib/services/itikaf";
import {
  detectImgFormat, generateQrDataUrl, getItikafVerifyUrl,
  loadLogoDataUrl, loadRegistrationAsset,
} from "./itikaf-assets";

export async function appendItikafCardPages(doc: jsPDF, reg: ItikafRegistration, addFirstPage: boolean): Promise<void> {
  const [logo, passport, qr] = await Promise.all([
    loadLogoDataUrl(),
    loadRegistrationAsset(reg.id, "passport"),
    generateQrDataUrl(getItikafVerifyUrl(reg.registration_code)),
  ]);

  if (addFirstPage) doc.addPage([85.6, 54], "landscape");

  // FRONT
  doc.setFillColor(6, 46, 43); doc.rect(0, 0, 85.6, 54, "F");
  doc.setFillColor(11, 79, 74); doc.rect(0, 0, 85.6, 14.5, "F");
  doc.setFillColor(201, 147, 53); doc.rect(0, 14.5, 85.6, 0.9, "F");
  doc.setDrawColor(201, 147, 53); doc.setLineWidth(0.5); doc.roundedRect(1.8, 1.8, 82, 50.4, 2.5, 2.5, "S");

  if (logo) { try { doc.setFillColor(255, 255, 255); doc.roundedRect(3.5, 2.2, 11.2, 11.2, 1.8, 1.8, "F"); doc.addImage(logo, detectImgFormat(logo), 4.2, 2.8, 9.8, 10); } catch {} }
  doc.setTextColor(201, 147, 53); doc.setFont("helvetica", "bold"); doc.setFontSize(6.2);
  doc.text("JAMIA MOSQUE COMMITTEE | NAIROBI", 16.5, 6.8);
  doc.setTextColor(255, 255, 255); doc.setFontSize(8.5);
  doc.text(`OFFICIAL ITIKAF PASS - ${reg.season_label}`, 16.5, 11.4);

  if (passport) {
    try {
      doc.setDrawColor(201, 147, 53); doc.setLineWidth(0.5); doc.roundedRect(4.5, 18.2, 20.4, 23.4, 1.8, 1.8, "S");
      doc.addImage(passport, detectImgFormat(passport), 5, 18.7, 19.4, 22.4);
    } catch {}
  }

  doc.setTextColor(255, 255, 255); doc.setFont("helvetica", "bold"); doc.setFontSize(9.5);
  doc.text(doc.splitTextToSize(reg.full_name, 54).slice(0, 2), 28, 22.5);
  doc.setTextColor(94, 234, 212); doc.setFont("courier", "bold"); doc.setFontSize(8);
  doc.text(reg.registration_code, 28, 30.5);
  doc.setFont("helvetica", "normal"); doc.setFontSize(6.5); doc.setTextColor(226, 232, 240);
  doc.text(`ID NO: ${reg.id_number}`, 28, 35.5);
  doc.text(`AREA: ${(reg.residential_area || "").replace(/[—–]/g, "-")}`, 28, 39.5);

  doc.setFillColor(201, 147, 53); doc.roundedRect(4.5, 44.2, 76.6, 5.6, 1.4, 1.4, "F");
  doc.setTextColor(6, 46, 43); doc.setFont("helvetica", "bold"); doc.setFontSize(6.5);
  doc.text(`STATUS: ${reg.status.toUpperCase()}  |  SPIRITUAL RETREAT ACCESS PASS`, 42.8, 47.9, { align: "center" });

  // BACK WITH QR VERIFICATION
  doc.addPage([85.6, 54], "landscape");
  doc.setFillColor(248, 250, 252); doc.rect(0, 0, 85.6, 54, "F");
  doc.setFillColor(6, 46, 43); doc.rect(0, 0, 85.6, 9, "F");
  doc.setFillColor(201, 147, 53); doc.rect(0, 9, 85.6, 0.7, "F");
  doc.setTextColor(255, 255, 255); doc.setFont("helvetica", "bold"); doc.setFontSize(7);
  doc.text("VERIFICATION & EMERGENCY INFORMATION", 42.8, 5.8, { align: "center" });

  doc.setFillColor(255, 255, 255); doc.setDrawColor(6, 46, 43); doc.setLineWidth(0.4); doc.roundedRect(5, 13, 27, 27, 2, 2, "FD");
  doc.addImage(qr, "PNG", 6.5, 14.5, 24, 24);
  doc.setTextColor(6, 46, 43); doc.setFontSize(5.5); doc.text("SCAN TO VERIFY", 18.5, 43, { align: "center" });

  doc.setFont("helvetica", "bold"); doc.setFontSize(6.5); doc.setTextColor(6, 46, 43);
  doc.text("EMERGENCY NEXT OF KIN", 36, 16.5);
  doc.setFont("helvetica", "normal"); doc.setTextColor(30, 41, 59);
  doc.text(reg.next_of_kin_name, 36, 20.5);
  doc.text(`Tel: ${reg.next_of_kin_phone}`, 36, 24);
  doc.setFont("helvetica", "bold"); doc.setTextColor(180, 83, 9); doc.text("MEDICAL ALERT", 36, 30);
  doc.setFont("helvetica", "normal"); doc.setTextColor(30, 41, 59);
  doc.text(doc.splitTextToSize(reg.medical_condition || "None", 45).slice(0, 2), 36, 33.8);
  doc.setFontSize(5.4); doc.setTextColor(100, 116, 139);
  doc.text("Property of Jamia Mosque Committee Nairobi. Non-transferable.", 42.8, 48.5, { align: "center" });
  doc.text("If found, please return to Jamia Mosque Administration Office.", 42.8, 51.4, { align: "center" });
}

export async function buildItikafCardPdf(reg: ItikafRegistration): Promise<jsPDF> {
  const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: [85.6, 54] });
  await appendItikafCardPages(doc, reg, false);
  return doc;
}

export async function downloadItikafCardPdf(reg: ItikafRegistration) {
  const doc = await buildItikafCardPdf(reg);
  doc.save(`ID_Card_${reg.registration_code}_${reg.full_name.replace(/[^a-zA-Z0-9]+/g, "_")}.pdf`);
}
