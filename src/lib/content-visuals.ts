import aboutTeamImage from "@/assets/generated/mpu-about-team.webp";
import architectureConstructionImage from "@/assets/generated/mpu-architecture-construction.webp";
import careersTrainingImage from "@/assets/generated/mpu-careers-training.webp";
import electricalServiceImage from "@/assets/generated/mpu-electrical-service.webp";
import heroElectricalImage from "@/assets/generated/mpu-hero-electrical.webp";
import procurementLogisticsImage from "@/assets/generated/mpu-procurement-logistics.webp";
import solarSustainabilityImage from "@/assets/generated/mpu-solar-sustainability.webp";
import telecomSoftwareImage from "@/assets/generated/mpu-telecom-software.webp";

export { aboutTeamImage, careersTrainingImage, heroElectricalImage, solarSustainabilityImage };

const SERVICE_IMAGES: Record<string, string> = {
  "pemasangan-jaringan-listrik-bangunan": electricalServiceImage,
  "perbaikan-pemeliharaan-jaringan-listrik": electricalServiceImage,
  "instalasi-listrik-tegangan-rendah": electricalServiceImage,
  "sistem-fotovoltaik": solarSustainabilityImage,
  "penyimpanan-daya-pengisi-daya-listrik": solarSustainabilityImage,
  "jaringan-listrik-infrastruktur-sipil": heroElectricalImage,
  "aktivitas-arsitektural-manajemen-konstruksi": architectureConstructionImage,
  "pemasangan-jaringan-telekomunikasi": telecomSoftwareImage,
  "konstruksi-renovasi-gedung": architectureConstructionImage,
  "pengadaan-perdagangan-besar": procurementLogisticsImage,
  "aktivitas-kurir-pengiriman": procurementLogisticsImage,
  "penyediaan-tenaga-kerja-sdm": careersTrainingImage,
  "pengembangan-perangkat-lunak": telecomSoftwareImage,
};

const ARTICLE_IMAGES: Record<string, string> = {
  "ruang-lingkup-pemasangan-jaringan-listrik-bangunan": electricalServiceImage,
  "pentingnya-pemeliharaan-instalasi-listrik-berkala": electricalServiceImage,
  "peran-konsultansi-arsitektural-perencanaan-bangunan": architectureConstructionImage,
  "fotovoltaik-penyimpanan-daya-pengisi-daya-listrik": solarSustainabilityImage,
};

export function serviceVisual(slug: string, uploaded?: string | null) {
  return uploaded || SERVICE_IMAGES[slug] || heroElectricalImage;
}

export function articleVisual(slug: string, uploaded?: string | null) {
  return uploaded || ARTICLE_IMAGES[slug] || heroElectricalImage;
}

export function projectVisual(slug: string, uploaded?: string | null) {
  if (uploaded) return uploaded;
  if (slug.includes("pemeliharaan")) return electricalServiceImage;
  if (slug.includes("koordinasi")) return architectureConstructionImage;
  return heroElectricalImage;
}

export function isFounderExperience(project: { name: string; slug: string }) {
  return (
    project.slug.startsWith("pengalaman-pendiri-") ||
    project.name.toLowerCase().startsWith("pengalaman pendiri:")
  );
}
