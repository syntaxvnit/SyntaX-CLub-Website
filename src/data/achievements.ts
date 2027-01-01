export interface Achievement {
  title: string;
  recipient?: string;
  year?: string;
  detail?: string;
  art: string;
  artAlt: string;
}

export const achievements: Achievement[] = [
  {
    title: "FOSSEE Project Contributions",
    recipient: "Aritra Sarkar",
    year: "2026",
    // FOSSEE is based at IIT Bombay. Campus photo by Arne Hückelheim, CC BY-SA 3.0: https://commons.wikimedia.org/wiki/File:IITBMainBuildingCROP.jpg
    art: "/print/achievements/fossee-2026.webp",
    artAlt: "Main building at IIT Bombay, home of the FOSSEE project",
  },
  {
    title: "ICPC Regionals",
    recipient: "Swanand Dhere",
    year: "2025",
    // Event gallery: https://amritaicpc.in/gallery
    art: "/print/achievements/icpc-2025.webp",
    artAlt: "Opening ceremony screens at the ICPC Amritapuri regional",
  },
  {
    title: "Flipkart GRiD 7.0 Semifinalist",
    recipient: "Omkar More",
    // Event photo: https://www.linkedin.com/posts/flipkart_leapintothegrid-flipkartgrid7-earlycareers-activity-7358811721118994432-EXq1
    art: "/print/achievements/flipkart-grid-7.webp",
    artAlt: "Trophies on display at the Flipkart GRiD 7.0 grand finale",
  },
  {
    title: "Hacker House Goa Finalist",
    recipient: "Shresth Verma",
    year: "2024",
    // 2024 event venue photo: https://www.gtdchotels.com/hotel/hotel/gt-goveia-suites-hotels
    art: "/print/achievements/hacker-house-goa-2024.webp",
    artAlt: "GT Goveia Suites in Candolim, the venue for Hacker House Goa 2024",
  },
  {
    title: "Google Summer of Code Selection",
    recipient: "Aryann Dwivedi",
    year: "2024",
    // 2024 Mentor Summit photo: https://www.linkedin.com/posts/mbcse_gsoc2024-opensource-google-activity-7258234519789436928-kT5G
    art: "/print/achievements/gsoc-2024.webp",
    artAlt: "Google Summer of Code anniversary signs at the 2024 Mentor Summit",
  },
  {
    title: "Infrastructure Projects for VNIT",
    detail: "IG App, CRC Manager, VNIT Telephone Directory, IEEE Conference Website, and more",
    art: "ink0",
    artAlt: "VNIT Nagpur campus building at night",
  },
];
