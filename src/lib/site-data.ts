import bridge from "@/assets/project-bridge.jpg";
import industrial from "@/assets/project-industrial.jpg";
import tower from "@/assets/project-tower.jpg";

export const COMPANY = {
  name: "PT Mahesa Pilar Utama",
  short: "MPU",
  tagline: "Membangun Pilar Kekuatan Bangsa",
  description:
    "Penyedia layanan konstruksi, infrastruktur, engineering, procurement, dan project management berskala nasional.",
  founded: 2008,
  email: "corporate@mahesapilarutama.co.id",
  phone: "+62 21 5790 1234",
  address: "Menara Mahesa, Jl. Jenderal Sudirman Kav. 52-53, Jakarta Selatan 12190",
  social: {
    linkedin: "#",
    instagram: "#",
    youtube: "#",
  },
};

export const STATS = [
  { value: "16+", label: "Tahun Pengalaman" },
  { value: "240+", label: "Proyek Diselesaikan" },
  { value: "34", label: "Provinsi Cakupan" },
  { value: "1.800+", label: "Tenaga Profesional" },
];

export type Service = {
  slug: string;
  title: string;
  short: string;
  description: string;
  capabilities: string[];
};

export const SERVICES: Service[] = [
  {
    slug: "construction",
    title: "General Construction",
    short: "Pembangunan gedung tinggi, kawasan industri, dan fasilitas publik.",
    description:
      "Layanan konstruksi terpadu mulai dari design-build hingga turnkey project untuk gedung komersial, perkantoran, hotel, rumah sakit, dan kawasan industri.",
    capabilities: [
      "High-rise Building",
      "Industrial Estate",
      "Hospital & Healthcare",
      "Mixed-use Development",
    ],
  },
  {
    slug: "infrastructure",
    title: "Infrastructure Development",
    short: "Jalan tol, jembatan, bandara, pelabuhan, dan bendungan.",
    description:
      "Pengembangan infrastruktur strategis yang menghubungkan dan menggerakkan ekonomi nasional dengan standar kualitas internasional.",
    capabilities: [
      "Toll Road & Highway",
      "Bridge & Viaduct",
      "Airport & Port",
      "Dam & Water Resources",
    ],
  },
  {
    slug: "engineering",
    title: "Engineering, Procurement & Construction",
    short: "EPC terintegrasi untuk sektor energi dan industri berat.",
    description:
      "Solusi EPC end-to-end untuk pembangkit listrik, kilang, petrokimia, dan fasilitas energi terbarukan dengan track record on-time delivery.",
    capabilities: ["Power Plant", "Oil & Gas Facility", "Petrochemical", "Renewable Energy"],
  },
  {
    slug: "industrial-services",
    title: "Industrial Services",
    short: "Maintenance, fabrication, dan operational support.",
    description:
      "Layanan industri jangka panjang termasuk plant maintenance, mechanical fabrication, dan inspection untuk menjaga keandalan aset klien.",
    capabilities: [
      "Plant Maintenance",
      "Mechanical Fabrication",
      "NDT & Inspection",
      "Shutdown Services",
    ],
  },
  {
    slug: "project-management",
    title: "Project Management Consultancy",
    short: "Manajemen proyek dari studi kelayakan hingga commissioning.",
    description:
      "Konsultansi manajemen proyek berbasis PMI dan FIDIC untuk memastikan proyek selesai tepat biaya, waktu, dan mutu.",
    capabilities: [
      "Feasibility Study",
      "Project Control",
      "QA/QC Management",
      "Commissioning Support",
    ],
  },
  {
    slug: "procurement",
    title: "Strategic Procurement",
    short: "Sourcing dan supply chain untuk proyek skala besar.",
    description:
      "Layanan procurement strategis dengan jaringan vendor global untuk memastikan material dan equipment sampai tepat waktu dan kompetitif.",
    capabilities: ["Vendor Management", "Global Sourcing", "Logistics", "Contract Administration"],
  },
];

export type Project = {
  slug: string;
  name: string;
  category: string;
  client: string;
  location: string;
  year: number;
  value: string;
  image: string;
  featured?: boolean;
  description: string;
};

export const PROJECTS: Project[] = [
  {
    slug: "tol-trans-sumatera-seksi-7",
    name: "Jalan Tol Trans-Sumatera Seksi 7",
    category: "Infrastructure",
    client: "Hutama Karya (Persero)",
    location: "Lampung – Sumatera Selatan",
    year: 2024,
    value: "Rp 4,8 Triliun",
    image: bridge,
    featured: true,
    description:
      "Pembangunan ruas tol sepanjang 87 km termasuk 12 jembatan utama dan 4 simpang susun, diselesaikan 3 bulan lebih cepat dari jadwal.",
  },
  {
    slug: "refinery-balikpapan-upgrade",
    name: "Refinery Balikpapan Phase II Upgrade",
    category: "EPC",
    client: "Pertamina Refinery Unit V",
    location: "Balikpapan, Kalimantan Timur",
    year: 2023,
    value: "USD 320 Juta",
    image: industrial,
    featured: true,
    description:
      "EPC modernisasi unit pengolahan dengan kapasitas 360.000 BPD termasuk instalasi RFCC dan utilities baru.",
  },
  {
    slug: "menara-cipta-jakarta",
    name: "Menara Cipta Jakarta",
    category: "Construction",
    client: "Cipta Property Group",
    location: "Jakarta Selatan",
    year: 2024,
    value: "Rp 1,9 Triliun",
    image: tower,
    featured: true,
    description:
      "Mixed-use tower 52 lantai dengan sertifikasi LEED Gold, menggabungkan kantor premium, residential, dan retail podium.",
  },
  {
    slug: "bendungan-cikadu",
    name: "Bendungan Cikadu",
    category: "Infrastructure",
    client: "Kementerian PUPR",
    location: "Jawa Barat",
    year: 2022,
    value: "Rp 1,3 Triliun",
    image: bridge,
    description:
      "Bendungan multifungsi dengan kapasitas tampung 68 juta m³ untuk irigasi dan PLTA 12 MW.",
  },
  {
    slug: "plant-petrokimia-cilegon",
    name: "Petrochemical Plant Cilegon",
    category: "EPC",
    client: "Chandra Asri Petrochemical",
    location: "Cilegon, Banten",
    year: 2023,
    value: "USD 180 Juta",
    image: industrial,
    description: "EPC unit polyethylene baru dengan kapasitas 400.000 ton per tahun.",
  },
  {
    slug: "kantor-pusat-bumn-energi",
    name: "Kantor Pusat BUMN Energi",
    category: "Construction",
    client: "Confidential BUMN Client",
    location: "Jakarta Pusat",
    year: 2021,
    value: "Rp 980 Miliar",
    image: tower,
    description:
      "Headquarters 28 lantai dengan green building certification dan smart building technology.",
  },
];

export const PROJECT_CATEGORIES = ["All", "Construction", "Infrastructure", "EPC"] as const;

export type Article = {
  slug: string;
  title: string;
  category: string;
  date: string;
  excerpt: string;
  image: string;
  author: string;
};

export const ARTICLES: Article[] = [
  {
    slug: "mpu-raih-penghargaan-kontraktor-terbaik-2025",
    title: "MPU Raih Penghargaan Kontraktor Terbaik 2025 dari Kementerian PUPR",
    category: "Corporate News",
    date: "2025-11-12",
    excerpt:
      "Mahesa Pilar Utama dianugerahi penghargaan Kontraktor Terbaik kategori infrastruktur jalan dan jembatan atas konsistensi kualitas dan ketepatan waktu.",
    image: tower,
    author: "Corporate Communication",
  },
  {
    slug: "groundbreaking-bendungan-multifungsi",
    title: "Groundbreaking Bendungan Multifungsi di Sulawesi Tenggara",
    category: "Project Update",
    date: "2025-10-28",
    excerpt:
      "Proyek bendungan dengan kapasitas 95 juta m³ resmi dimulai, ditargetkan selesai 2028 untuk mendukung ketahanan pangan dan energi.",
    image: bridge,
    author: "Project Division",
  },
  {
    slug: "sustainability-report-2024",
    title: "Sustainability Report 2024: Net-Zero Roadmap MPU",
    category: "Sustainability",
    date: "2025-09-15",
    excerpt:
      "Laporan keberlanjutan menunjukkan penurunan emisi karbon operasional sebesar 28% dibanding 2022, serta target net-zero 2045.",
    image: industrial,
    author: "ESG Division",
  },
  {
    slug: "kemitraan-strategis-teknologi-bim",
    title: "Kemitraan Strategis Adopsi Teknologi BIM Level 3",
    category: "Innovation",
    date: "2025-08-30",
    excerpt:
      "MPU menggandeng penyedia teknologi global untuk mengimplementasikan Building Information Modeling Level 3 di seluruh proyek aktif.",
    image: tower,
    author: "Digital Transformation",
  },
];

export type Job = {
  slug: string;
  title: string;
  location: string;
  type: string;
  department: string;
  posted: string;
  description: string;
};

export const JOBS: Job[] = [
  {
    slug: "senior-project-manager",
    title: "Senior Project Manager – Infrastructure",
    location: "Jakarta / Site Project",
    type: "Full-time",
    department: "Project Management",
    posted: "2025-11-10",
    description:
      "Memimpin proyek infrastruktur skala nasional dengan nilai >Rp 1T, minimal 10 tahun pengalaman EPC/infrastruktur.",
  },
  {
    slug: "civil-engineer",
    title: "Civil Engineer – Highway & Bridge",
    location: "Sumatera",
    type: "Full-time",
    department: "Engineering",
    posted: "2025-11-05",
    description:
      "Engineering desain dan supervisi struktur jembatan, minimal 4 tahun pengalaman, SKA Madya.",
  },
  {
    slug: "qhse-manager",
    title: "QHSE Manager",
    location: "Jakarta",
    type: "Full-time",
    department: "QHSE",
    posted: "2025-11-01",
    description:
      "Mengelola sistem QHSE terintegrasi (ISO 9001, 14001, 45001), pengalaman 8+ tahun di kontraktor utama.",
  },
  {
    slug: "procurement-specialist",
    title: "Procurement Specialist – EPC",
    location: "Jakarta",
    type: "Full-time",
    department: "Procurement",
    posted: "2025-10-25",
    description: "Sourcing equipment dan material EPC global, kemampuan negosiasi kontrak FIDIC.",
  },
  {
    slug: "esg-analyst",
    title: "ESG & Sustainability Analyst",
    location: "Jakarta",
    type: "Full-time",
    department: "Corporate Affairs",
    posted: "2025-10-20",
    description: "Mengelola pelaporan ESG, GRI Standards, dan inisiatif keberlanjutan korporat.",
  },
  {
    slug: "site-supervisor",
    title: "Site Supervisor – High-rise",
    location: "Jakarta",
    type: "Contract",
    department: "Construction",
    posted: "2025-10-15",
    description:
      "Supervisi pekerjaan struktur gedung tinggi, pengalaman minimal 5 tahun di proyek serupa.",
  },
];

export const PARTNERS = [
  "Pertamina",
  "PLN",
  "Hutama Karya",
  "Wijaya Karya",
  "Adhi Karya",
  "Waskita",
  "Chandra Asri",
  "PUPR",
  "Jasa Marga",
  "Pelindo",
  "Angkasa Pura",
  "Krakatau Steel",
];

export const CERTIFICATIONS = [
  { name: "ISO 9001:2015", desc: "Quality Management System" },
  { name: "ISO 14001:2015", desc: "Environmental Management" },
  { name: "ISO 45001:2018", desc: "Occupational Health & Safety" },
  { name: "ISO 37001:2016", desc: "Anti-Bribery Management" },
  { name: "SBU LPJK", desc: "Sertifikat Badan Usaha Kualifikasi Besar" },
  { name: "CSMS Pertamina", desc: "Contractor Safety Management" },
];

export const TESTIMONIALS = [
  {
    quote:
      "Eksekusi MPU pada proyek Tol Trans-Sumatera Seksi 7 sangat profesional. Selesai 3 bulan lebih cepat dengan kualitas di atas spesifikasi.",
    name: "Ir. Bambang Suryadi",
    role: "Direktur Operasi, Hutama Karya",
  },
  {
    quote:
      "Kompetensi EPC tim Mahesa Pilar Utama adalah salah satu yang terbaik di Indonesia, terutama untuk proyek strategis sektor energi.",
    name: "Dr. Andini Pratama",
    role: "Project Director, Pertamina",
  },
  {
    quote:
      "Komitmen terhadap QHSE dan governance membuat MPU menjadi mitra long-term yang sangat kami percaya.",
    name: "Hendra Wijaya",
    role: "VP Engineering, Chandra Asri",
  },
];

export const LEADERSHIP = [
  { name: "Ir. Soedarmadi Mahesa", role: "Komisaris Utama" },
  { name: "Dipl.-Ing. Rendra Pradipta", role: "Direktur Utama" },
  { name: "Ir. Lestari Hapsari, M.Sc.", role: "Direktur Operasi" },
  { name: "Dr. Ardhi Kusuma", role: "Direktur Keuangan" },
  { name: "Ir. Maulana Yusuf", role: "Direktur SDM & Umum" },
  { name: "Ir. Nina Suprapti", role: "Direktur Pengembangan Bisnis" },
];
