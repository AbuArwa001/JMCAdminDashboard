import jsPDF from "jspdf";
import { ItikafRegistration } from "@/lib/services/itikaf";
import {
  detectImgFormat, generateQrDataUrl, getItikafVerifyUrl,
  loadLogoDataUrl, loadRegistrationAsset,
} from "./itikaf-assets";

export async function buildItikafDossierPdf(reg: ItikafRegistration): Promise<jsPDF> {
  const [logo, passport, idDoc, qr] = await Promise.all([
    loadLogoDataUrl(),
    loadRegistrationAsset(reg.id, "passport"),
    loadRegistrationAsset(reg.id, "id_document"),
    generateQrDataUrl(getItikafVerifyUrl(reg.registration_code)),
  ]);

  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  doc.setFillColor(6, 46, 43);
  doc.rect(0, 0, 210, 42, "F");
  doc.setFillColor(201, 147, 53);
  doc.rect(0, 42, 210, 1.8, "F");

  if (logo) {
    try { doc.addImage(logo, detectImgFormat(logo), 14, 7, 26, 26); } catch {}
  }
  doc.setTextColor(201, 147, 53);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text("JAMIA MOSQUE COMMITTEE | NAIROBI", 46, 15);
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(17);
  doc.text(`ITIKAF PARTICIPANT DOSSIER`, 46, 24);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(209, 250, 229);
  doc.text(`Season ${reg.season_label}  |  Official Verification Code: ${reg.registration_code}`, 46, 32);

  doc.setFillColor(255, 255, 255);
  doc.roundedRect(170, 6, 28, 28, 3, 3, "F");
  doc.addImage(qr, "PNG", 172, 8, 24, 24);

  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(14, 52, 182, 46, 4, 4, "FD");
  if (passport) {
    try {
      doc.setDrawColor(201, 147, 53);
      doc.setLineWidth(0.7);
      doc.roundedRect(19, 57, 34, 36, 2, 2, "S");
      doc.addImage(passport, detectImgFormat(passport), 20, 58, 32, 34);
    } catch {}
  }

  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(15);
  doc.text(reg.full_name, 60, 65);
  doc.setFontSize(9.5);
  doc.setTextColor(13, 148, 136);
  doc.text(`PASS CODE: ${reg.registration_code}   |   STATUS: ${reg.status.toUpperCase()}`, 60, 72);
  doc.setTextColor(71, 85, 105);
  doc.setFont("helvetica", "normal");
  doc.text(`ID / Passport No: ${reg.id_number}`, 60, 80);
  doc.text(`Mobile: ${reg.phone_number}  |  Area: ${(reg.residential_area || "").replace(/[—–]/g, "-")}`, 60, 86);
  doc.text(`Submitted: ${new Date(reg.created_at).toLocaleString()}`, 60, 92);

  const section = (title: string, y: number) => {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(6, 46, 43);
    doc.text(title, 14, y);
    doc.setDrawColor(201, 147, 53);
    doc.setLineWidth(0.4);
    doc.line(14, y + 1.8, 196, y + 1.8);
  };

  section("EMERGENCY & MEDICAL PROFILE", 110);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(30, 41, 59);
  doc.text(`Next of Kin: ${reg.next_of_kin_name}`, 14, 119);
  doc.text(`Next of Kin Phone: ${reg.next_of_kin_phone}`, 110, 119);
  doc.setFillColor(255, 251, 235);
  doc.setDrawColor(253, 230, 138);
  doc.roundedRect(14, 124, 182, 20, 3, 3, "FD");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(180, 83, 9);
  doc.text("MEDICAL CONDITION / HISTORY", 18, 130);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(30, 41, 59);
  doc.text(doc.splitTextToSize(reg.medical_condition || "None", 174).slice(0, 2), 18, 136);

  section("VERIFIED IDENTITY DOCUMENT COPY", 155);
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(14, 160, 182, 82, 3, 3, "FD");
  if (idDoc) {
    try { doc.addImage(idDoc, detectImgFormat(idDoc), 22, 164, 166, 74, undefined, "FAST"); } catch {}
  } else {
    doc.setTextColor(148, 163, 184);
    doc.text("ID document preview unavailable — view directly on S3.", 60, 202);
  }

  section("COMMITTEE DECISION & AUTHENTICATION", 254);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(51, 65, 85);
  doc.text(`Committee Notes: ${reg.admin_notes || "Verified and cleared for Jamia Mosque Itikaf."}`, 14, 262);
  doc.text("Authorised Signatory: ______________________________   Official Stamp", 14, 276);
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text(`Scan QR code or visit ${getItikafVerifyUrl(reg.registration_code)} to authenticate this dossier.`, 14, 287);
  return doc;
}

export async function downloadItikafDossierPdf(reg: ItikafRegistration) {
  const doc = await buildItikafDossierPdf(reg);
  doc.save(`Dossier_${reg.registration_code}_${reg.full_name.replace(/[^a-zA-Z0-9]+/g, "_")}.pdf`);
}
