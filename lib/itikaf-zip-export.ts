import jsPDF from "jspdf";
import JSZip from "jszip";
import { ItikafRegistration } from "@/lib/services/itikaf";
import { buildItikafDossierPdf } from "./itikaf-dossier-pdf";
import { appendItikafCardPages, buildItikafCardPdf } from "./itikaf-card-pdf";

export interface BulkZipProgress {
  completedDocs: number;
  totalDocs: number;
  percent: number;
  remainingPercent: number;
  currentLabel: string;
}

const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;

function saveBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click();
  document.body.removeChild(a); URL.revokeObjectURL(url);
}

function makeEmitter(totalDocs: number, onProgress: (p: BulkZipProgress) => void) {
  let completedDocs = 0;
  return {
    step(label: string, inc = 0) {
      completedDocs += inc;
      const percent = totalDocs > 0 ? Math.round((completedDocs / totalDocs) * 100) : 100;
      onProgress({ completedDocs, totalDocs, percent, remainingPercent: Math.max(0, 100 - percent), currentLabel: label });
    },
  };
}

export async function downloadBulkApprovedZip(applicants: ItikafRegistration[], onProgress: (p: BulkZipProgress) => void): Promise<void> {
  const zip = new JSZip();
  const em = makeEmitter(applicants.length * 2, onProgress);
  em.step("Preparing executive dossier archive...");
  const csvLines = ["Code,Full Name,ID No,Phone,Area,Next of Kin,NOK Phone,Medical,Status"];

  for (const reg of applicants) {
    const folder = zip.folder(`${reg.registration_code}_${reg.full_name.replace(/[^a-zA-Z0-9]+/g, "_").slice(0, 32)}`);
    em.step(`Generating Dossier PDF for ${reg.full_name}...`);
    folder?.file(`Dossier_${reg.registration_code}.pdf`, (await buildItikafDossierPdf(reg)).output("arraybuffer"));
    em.step(`Packaged Dossier for ${reg.full_name}`, 1);

    em.step(`Generating Print ID Card for ${reg.full_name}...`);
    folder?.file(`ID_Card_${reg.registration_code}.pdf`, (await buildItikafCardPdf(reg)).output("arraybuffer"));
    em.step(`Packaged ID Card for ${reg.full_name}`, 1);

    csvLines.push([reg.registration_code, reg.full_name, reg.id_number, reg.phone_number, reg.residential_area, reg.next_of_kin_name, reg.next_of_kin_phone, reg.medical_condition, reg.status].map(esc).join(","));
  }
  zip.file("Approved_Itikaf_Registry.csv", csvLines.join("\n"));
  em.step("Compressing ZIP archive...");
  saveBlob(await zip.generateAsync({ type: "blob" }), `Jamia_Itikaf_Approved_Dossiers_${new Date().toISOString().slice(0, 10)}.zip`);
}

export async function downloadBulkCardsZip(applicants: ItikafRegistration[], onProgress: (p: BulkZipProgress) => void): Promise<void> {
  const zip = new JSZip();
  const cardsFolder = zip.folder("Individual_Print_Cards");
  const combined = new jsPDF({ orientation: "landscape", unit: "mm", format: [85.6, 54] });
  const em = makeEmitter(applicants.length + 1, onProgress);
  em.step("Preparing bulk print-ready ID cards...");

  for (let i = 0; i < applicants.length; i++) {
    const reg = applicants[i];
    const safe = reg.full_name.replace(/[^a-zA-Z0-9]+/g, "_").slice(0, 32);
    em.step(`Rendering CR80 Card for ${reg.full_name}...`);
    cardsFolder?.file(`ID_Card_${reg.registration_code}_${safe}.pdf`, (await buildItikafCardPdf(reg)).output("arraybuffer"));
    await appendItikafCardPages(combined, reg, i > 0);
    em.step(`Packaged Card for ${reg.full_name}`, 1);
  }

  em.step("Building combined print-all CR80 PDF...");
  zip.file("ALL_APPROVED_CARDS_PRINT_READY.pdf", combined.output("arraybuffer"));
  em.step("Compressing Print Cards ZIP...", 1);
  saveBlob(await zip.generateAsync({ type: "blob" }), `Jamia_Itikaf_Print_Cards_${new Date().toISOString().slice(0, 10)}.zip`);
}
