export const ITIKAF_REGIONS: Record<string, string[]> = {
  "Westlands and North-West": [
    "Westlands", "Parklands", "Highridge", "Spring Valley", "Loresho", "Kitisuru",
    "Kyuna", "Lower Kabete", "Mountain View", "Kangemi", "Uthiru", "Muthangari",
    "Brookside", "Riverside",
  ],
  "Kilimani, Lavington and Dagoretti": [
    "Kilimani", "Kileleshwa", "Lavington", "Hurlingham", "Upper Hill", "Woodley",
    "Adams Arcade", "Jamhuri", "Dagoretti Corner", "Kawangware", "Riruta",
    "Satellite", "Waithaka", "Mutu-ini", "Ruthimitu",
  ],
  "Karen and Lang'ata": [
    "Karen", "Hardy", "Lang'ata", "Otiende", "Southlands", "Nairobi West",
    "Madaraka", "Nyayo Highrise", "South C", "Mugoya", "Akiba", "Onyonka",
  ],
  "Kibra Area": [
    "Kibera", "Olympic", "Ayany", "Fort Jesus", "Laini Saba", "Makina",
    "Lindi", "Sarang'ombe",
  ],
  "North and Thika Road": [
    "Muthaiga", "Gigiri", "Runda", "Nyari", "Rosslyn", "Ridgeways", "Thome",
    "Garden Estate", "Marurui", "Roysambu", "Zimmerman", "Githurai 44",
    "Kahawa West", "Kasarani", "Mwiki", "Clay City", "Hunters", "Santon",
    "Lucky Summer", "Baba Dogo",
  ],
  "Central and Mathare": [
    "Ngara", "Pangani", "Ziwani", "Kariokor", "Starehe", "Huruma", "Mathare",
    "Mathare North", "Mlango Kubwa", "Kiamaiko", "Eastleigh", "California",
    "Moi Air Base Area",
  ],
  "Inner Eastlands": [
    "Shauri Moyo", "Bahati", "Kaloleni", "Makongeni", "Mbotela", "Maringo",
    "Jericho", "Lumumba", "Ofafa", "Jerusalem", "Uhuru", "Buruburu", "Harambee",
    "Umoja", "Innercore", "Donholm", "Greenfields", "Savannah", "Hamza", "Makadara",
  ],
  "Outer Eastlands": [
    "Kariobangi North", "Kariobangi South", "Dandora", "Korogocho", "Kayole",
    "Komarock", "Matopeni", "Njiru", "Ruai", "Kamulu", "Utawala", "Mihang'o",
  ],
  "Embakasi and Mombasa Road": [
    "South B", "Hazina", "Industrial Area (Land Mawe)", "Imara Daima", "Pipeline",
    "Tassia", "Fedha", "Nyayo Estate Embakasi", "Embakasi Village",
    "Mukuru kwa Njenga", "Mukuru kwa Reuben",
  ],
  "Others (Outside Nairobi County)": [
    "Kahawa Sukari (Kiambu)", "Kahawa Wendani (Kiambu)", "Ruaka (Kiambu)",
    "Ruiru (Kiambu)", "Rongai (Kajiado)", "Kitengela (Kajiado)",
    "Syokimau (Machakos)", "Other (Specify)",
  ],
};

export const OTHER_ESTATE_OPTION = "Other (Specify)";

export function getEstatesForRegion(region: string): string[] {
  const list = ITIKAF_REGIONS[region] || [];
  return list.includes(OTHER_ESTATE_OPTION) ? list : [...list, OTHER_ESTATE_OPTION];
}
