import JSZip from "jszip";
import { ItikafRegistration } from "@/lib/services/itikaf";
import { buildItikafDossierPdf } from "./itikaf-dossier-pdf";
import { buildItikafCardPdf } from "./itikaf-card-pdf";

export interface BulkZipProgress {
  completedDocs: number;
  totalDocs: number;
  percent: number;
  remainingPercent: number;
  currentLabel: string;
}

const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;

export async function downloadBulkApprovedZip(
  applicants: ItikafRegistration[],
  onProgress: (p: BulkZipProgress) => void
): Promise<void> {
  const zip = new JSZip();
  const totalDocs = applicants.length * 2;
  let completedDocs = 0;

  const emit = (currentLabel: string) => {
    const percent = totalDocs > 0 ? Math.round((completedDocs / totalDocs) * 100) : 100;
    onProgress({
      completedDocs,
      totalDocs,
      percent,
      remainingPercent: Math.max(0, 100 - percent),
      currentLabel,
    });
  };

  emit("Preparing executive package...");
  const csvLines = ["Code,Full Name,ID No,Phone,Area,Next of Kin,NOK Phone,Medical,Status"];

  for (const reg of applicants) {
    const safeName = reg.full_name.replace(/[^a-zA-Z0-9]+/g, "_").slice(0, 32);
    const folder = zip.folder(`${reg.registration_code}_${safeName}`);

    emit(`Generating Dossier PDF for ${reg.full_name}...`);
    const dossierPdf = await buildItikafDossierPdf(reg);
    folder?.file(`Dossier_${reg.registration_code}.pdf`, dossierPdf.output("arraybuffer"));
    completedDocs += 1;
    emit(`Packaged Dossier for ${reg.full_name}`);

    emit(`Generating Print ID Card for ${reg.full_name}...`);
    const cardPdf = await buildItikafCardPdf(reg);
    folder?.file(`ID_Card_${reg.registration_code}.pdf`, cardPdf.output("arraybuffer"));
    completedDocs += 1;
    emit(`Packaged ID Card for ${reg.full_name}`);

    csvLines.push([
      reg.registration_code, reg.full_name, reg.id_number, reg.phone_number,
      reg.residential_area, reg.next_of_kin_name, reg.next_of_kin_phone,
      reg.medical_condition, reg.status,
    ].map(esc).join(","));
  }

  zip.file("Approved_Itikaf_Registry.csv", csvLines.join("\n"));
  emit("Compressing ZIP archive...");
  const blob = await zip.generateAsync({ type: "blob" });

  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `Jamia_Itikaf_Approved_Dossiers_${new Date().toISOString().slice(0, 10)}.zip`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
