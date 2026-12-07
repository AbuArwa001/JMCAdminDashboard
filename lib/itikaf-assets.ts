import QRCode from "qrcode";
import api from "@/lib/api";

let cachedLogo: string | null = null;

export function getItikafVerifyUrl(code: string): string {
  const base = typeof window !== "undefined" ? window.location.origin : "https://donations.jamiamosque.co.ke";
  return `${base}/verify-itikaf/${encodeURIComponent(code)}`;
}

export async function generateQrDataUrl(text: string): Promise<string> {
  return QRCode.toDataURL(text, {
    width: 320,
    margin: 1,
    color: { dark: "#062E2B", light: "#FFFFFF" },
  });
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(String(reader.result || ""));
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

export async function loadLogoDataUrl(): Promise<string | null> {
  if (cachedLogo) return cachedLogo;
  try {
    const res = await fetch("/logo.png");
    if (!res.ok) return null;
    cachedLogo = await blobToDataUrl(await res.blob());
    return cachedLogo;
  } catch {
    return null;
  }
}

export async function loadRegistrationAsset(regId: number, kind: "passport" | "id_document"): Promise<string | null> {
  try {
    const res = await api.get(`/api/v1/itikaf/registrations/${regId}/asset/${kind}/`, { responseType: "blob" });
    return await blobToDataUrl(res.data);
  } catch {
    return null;
  }
}

export function detectImgFormat(dataUrl: string): "PNG" | "JPEG" {
  return dataUrl.startsWith("data:image/png") ? "PNG" : "JPEG";
}
