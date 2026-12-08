export const ITIKAF_LOCATIONS: Record<string, Record<string, string[]>> = {
  "Westlands & North-West": {
    "Westlands": ["Westlands CBD", "Parklands", "Highridge", "Muthangari", "Brookside", "Riverside", "Spring Valley"],
    "Kitisuru & Loresho": ["Loresho", "Kitisuru", "Kyuna", "Lower Kabete"],
    "Kangemi & Uthiru": ["Mountain View", "Kangemi", "Uthiru"],
  },
  "Kilimani, Lavington & Dagoretti": {
    "Kilimani & Kileleshwa": ["Kilimani", "Kileleshwa", "Hurlingham", "Upper Hill", "Woodley", "Adams Arcade", "Jamhuri"],
    "Lavington": ["Lavington", "Bernard Estate", "James Gichuru"],
    "Dagoretti": ["Dagoretti Corner", "Kawangware", "Riruta", "Satellite", "Waithaka", "Mutu-ini", "Ruthimitu"],
  },
  "Karen & Lang'ata": {
    "Karen": ["Karen", "Hardy", "Karen Plains", "Bogani"],
    "Lang'ata": ["Lang'ata", "Otiende", "Southlands", "Onyonka", "Uhuru Gardens", "Jonathan Ngeno"],
    "South C": ["Mugoya", "Akiba", "Five Star", "Belle Vue", "Ruby Estate", "South C Centre"],
    "Nairobi West & Madaraka": ["Nairobi West", "Madaraka", "Nyayo Highrise"],
  },
  "Kibra Area": {
    "Kibra": ["Kibera", "Olympic", "Ayany", "Fort Jesus", "Laini Saba", "Makina", "Lindi", "Sarang'ombe"],
  },
  "North & Thika Road": {
    "Muthaiga & Gigiri": ["Muthaiga", "Gigiri", "Runda", "Nyari", "Rosslyn", "Ridgeways"],
    "Thome & Roysambu": ["Thome", "Garden Estate", "Marurui", "Roysambu", "Zimmerman", "Githurai 44", "Kahawa West"],
    "Kasarani & Mwiki": ["Kasarani", "Mwiki", "Clay City", "Hunters", "Santon", "Lucky Summer", "Baba Dogo"],
  },
  "Central & Mathare": {
    "Central & Ngara": ["Ngara", "Pangani", "Ziwani", "Kariokor", "Starehe"],
    "Eastleigh": ["Eastleigh Sec 1", "Eastleigh Sec 2", "Eastleigh Sec 3", "California", "Moi Air Base Area", "Kiamaiko"],
    "Mathare & Huruma": ["Huruma", "Mathare", "Mathare North", "Mlango Kubwa"],
  },
  "Inner Eastlands": {
    "Makadara & Bahati": ["Shauri Moyo", "Bahati", "Kaloleni", "Makongeni", "Mbotela", "Maringo", "Jericho", "Lumumba", "Ofafa", "Jerusalem", "Uhuru", "Hamza", "Makadara"],
    "Buruburu": ["Buruburu Phase 1", "Buruburu Phase 2", "Buruburu Phase 3", "Buruburu Phase 4", "Buruburu Phase 5", "Harambee"],
    "Umoja & Donholm": ["Umoja 1", "Umoja 2", "Umoja 3", "Innercore", "Donholm", "Greenfields", "Savannah"],
  },
  "Outer Eastlands": {
    "Kariobangi & Dandora": ["Kariobangi North", "Kariobangi South", "Dandora", "Korogocho"],
    "Kayole & Komarock": ["Kayole", "Komarock", "Matopeni", "Njiru"],
    "Utawala & Ruai": ["Ruai", "Kamulu", "Utawala", "Mihang'o"],
  },
  "Embakasi & Mombasa Road": {
    "South B": ["South B", "Hazina", "Golden Gate", "Plainsview", "Industrial Area (Land Mawe)"],
    "Embakasi": ["Imara Daima", "Pipeline", "Tassia", "Fedha", "Nyayo Estate Embakasi", "Embakasi Village"],
    "Mukuru": ["Mukuru kwa Njenga", "Mukuru kwa Reuben"],
  },
  "Outside Nairobi County": {
    "Kiambu": ["Kahawa Sukari", "Kahawa Wendani", "Ruaka", "Ruiru", "Kiambu Town"],
    "Kajiado": ["Ongata Rongai", "Kitengela", "Ngong"],
    "Machakos": ["Syokimau", "Mlolongo", "Athi River"],
  },
};

export const OTHER_ESTATE_OPTION = "Other (Specify)";
export const getSubRegions = (region: string): string[] => Object.keys(ITIKAF_LOCATIONS[region] || {});
export const getEstates = (region: string, subRegion: string): string[] => [
  ...(ITIKAF_LOCATIONS[region]?.[subRegion] || []),
  OTHER_ESTATE_OPTION,
];
