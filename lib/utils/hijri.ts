const HIJRI_MONTHS = [
  "Muharram", "Safar", "Rabi' al-Awwal", "Rabi' al-Thani",
  "Jumada al-Awwal", "Jumada al-Thani", "Rajab", "Sha'ban",
  "Ramadan", "Shawwal", "Dhu al-Qi'dah", "Dhu al-Hijjah",
];

function getNairobiParts(): { year: number; month: number; day: number; hour: number; minute: number } {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Nairobi",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    hour12: false,
  }).formatToParts(new Date());
  const val = (t: string) => Number(parts.find((p) => p.type === t)?.value || 0);
  return { year: val("year"), month: val("month"), day: val("day"), hour: val("hour") % 24, minute: val("minute") };
}

export function getNairobiDateInput(): string {
  const { year, month, day } = getNairobiParts();
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function previewHijriDate(offsetDays: number, rolloverAtMaghrib: boolean): string {
  const n = getNairobiParts();
  const afterMaghrib = rolloverAtMaghrib && (n.hour > 18 || (n.hour === 18 && n.minute >= 30));
  const noonUtc = Date.UTC(n.year, n.month - 1, n.day, 12, 0, 0);
  const adjustedMs = noonUtc + (offsetDays + (afterMaghrib ? 1 : 0)) * 86400000;
  const jd = adjustedMs / 86400000 + 2440587.5;
  const l = Math.floor(jd - 1948440 + 10632);
  const nn = Math.floor((l - 1) / 10631);
  const l2 = l - 10631 * nn + 354;
  const j =
    Math.floor((10985 - l2) / 5316) * Math.floor((50 * l2) / 17719) +
    Math.floor(l2 / 5670) * Math.floor((43 * l2) / 15238);
  const l3 =
    l2 -
    Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) -
    Math.floor(j / 16) * Math.floor((15238 * j) / 43) +
    29;
  const m = Math.floor((24 * l3) / 709);
  const d = l3 - Math.floor((709 * m) / 24);
  const y = 30 * nn + j - 30;
  return `${d} ${HIJRI_MONTHS[Math.max(0, Math.min(11, m - 1))]} ${y} AH`;
}
