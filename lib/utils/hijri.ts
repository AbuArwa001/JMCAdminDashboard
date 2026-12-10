const HIJRI_MONTHS = [
  "Muharram", "Safar", "Rabi' al-Awwal", "Rabi' al-Thani",
  "Jumada al-Awwal", "Jumada al-Thani", "Rajab", "Sha'ban",
  "Ramadan", "Shawwal", "Dhu al-Qi'dah", "Dhu al-Hijjah",
];

export function previewHijriDate(offsetDays: number, rolloverAtMaghrib: boolean): string {
  const now = new Date();
  const afterMaghrib =
    rolloverAtMaghrib && (now.getHours() > 18 || (now.getHours() === 18 && now.getMinutes() >= 30));
  const adjusted = new Date(now.getTime() + (offsetDays + (afterMaghrib ? 1 : 0)) * 86400000);
  const jd = adjusted.getTime() / 86400000 + 2440587.5;
  const l = Math.floor(jd - 1948440 + 10632);
  const n = Math.floor((l - 1) / 10631);
  const l2 = l - 10631 * n + 354;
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
  const y = 30 * n + j - 30;
  return `${d} ${HIJRI_MONTHS[Math.max(0, Math.min(11, m - 1))]} ${y} AH`;
}
