export interface QrPosterFormat {
  id: string;
  label: string;
  group: "ISO A (Print)" | "ISO B (Posters)" | "Screens & Billboards";
  widthMm: number;
  heightMm: number;
  orientation: "portrait" | "landscape";
}

export const QR_POSTER_FORMATS: QrPosterFormat[] = [
  { id: "a4", label: "A4 Paper (210 × 297 mm)", group: "ISO A (Print)", widthMm: 210, heightMm: 297, orientation: "portrait" },
  { id: "a3", label: "A3 Poster (297 × 420 mm)", group: "ISO A (Print)", widthMm: 297, heightMm: 420, orientation: "portrait" },
  { id: "a2", label: "A2 Poster (420 × 594 mm)", group: "ISO A (Print)", widthMm: 420, heightMm: 594, orientation: "portrait" },
  { id: "a1", label: "A1 Large (594 × 841 mm)", group: "ISO A (Print)", widthMm: 594, heightMm: 841, orientation: "portrait" },
  { id: "a0", label: "A0 Giant (841 × 1189 mm)", group: "ISO A (Print)", widthMm: 841, heightMm: 1189, orientation: "portrait" },
  { id: "b4", label: "B4 Print (250 × 353 mm)", group: "ISO B (Posters)", widthMm: 250, heightMm: 353, orientation: "portrait" },
  { id: "b3", label: "B3 Poster (353 × 500 mm)", group: "ISO B (Posters)", widthMm: 353, heightMm: 500, orientation: "portrait" },
  { id: "b2", label: "B2 Poster (500 × 707 mm)", group: "ISO B (Posters)", widthMm: 500, heightMm: 707, orientation: "portrait" },
  { id: "b1", label: "B1 Large (707 × 1000 mm)", group: "ISO B (Posters)", widthMm: 707, heightMm: 1000, orientation: "portrait" },
  { id: "b0", label: "B0 Giant (1000 × 1414 mm)", group: "ISO B (Posters)", widthMm: 1000, heightMm: 1414, orientation: "portrait" },
  { id: "screen-16-9", label: "16:9 TV / Screen (4K Landscape)", group: "Screens & Billboards", widthMm: 338.67, heightMm: 190.5, orientation: "landscape" },
  { id: "screen-9-16", label: "9:16 Vertical Display / Status", group: "Screens & Billboards", widthMm: 190.5, heightMm: 338.67, orientation: "portrait" },
  { id: "billboard-3-1", label: "Billboard / Banner (3:1 Wide)", group: "Screens & Billboards", widthMm: 600, heightMm: 200, orientation: "landscape" },
];

export const getPosterFormat = (id: string): QrPosterFormat =>
  QR_POSTER_FORMATS.find((f) => f.id === id) || QR_POSTER_FORMATS[0];

export const slugifyTitle = (title: string) =>
  (title || "donation-drive").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 48);
