import { createFileRoute } from "@tanstack/react-router";
import { Leaf, Users, Scale, HeartHandshake } from "lucide-react";
import { SiteLayout, PageHeader } from "@/components/site/SiteLayout";
import { Card, CardContent } from "@/components/ui/card";

export const Route = createFileRoute("/sustainability")({
  head: () => ({
    meta: [
      { title: "Sustainability (ESG) — PT Mahesa Pilar Utama" },
      {
        name: "description",
        content: "Komitmen ESG MPU: program lingkungan, tanggung jawab sosial, dan tata kelola.",
      },
      { property: "og:title", content: "Sustainability MPU" },
      {
        property: "og:description",
        content: "Membangun yang berdampak baik bagi lingkungan dan generasi mendatang.",
      },
    ],
  }),
  component: SustainabilityPage,
});

const PILLARS = [
  {
    icon: Leaf,
    title: "Environmental",
    desc: "Target net-zero operasional 2045, reduksi 50% intensitas karbon pada 2030.",
    items: [
      "Energi terbarukan di kantor pusat",
      "Konstruksi berbasis material rendah karbon",
      "Pengelolaan limbah B3 bersertifikat",
    ],
  },
  {
    icon: Users,
    title: "Social",
    desc: "Pemberdayaan masyarakat di sekitar wilayah proyek.",
    items: [
      "Beasiswa anak pekerja konstruksi",
      "Pelatihan vokasi infrastruktur",
      "Program kesehatan komunitas",
    ],
  },
  {
    icon: Scale,
    title: "Governance",
    desc: "Tata kelola yang transparan, akuntabel, dan anti-suap.",
    items: ["ISO 37001 Anti-Bribery", "Whistleblowing System", "Audit independen tahunan"],
  },
];

const CSR = [
  {
    title: "Mahesa Mengajar",
    desc: "Program literasi teknik untuk 12.000+ siswa SMK di Indonesia.",
  },
  {
    title: "Pohon untuk Bangsa",
    desc: "Penanaman 250.000 pohon di area pasca-proyek infrastruktur.",
  },
  {
    title: "Disaster Response Unit",
    desc: "Tim alat berat dan engineer siaga untuk bencana alam nasional.",
  },
];

function SustainabilityPage() {
  return (
    <SiteLayout>
      <PageHeader
        eyebrow="Sustainability"
        title="Membangun dengan tanggung jawab."
        description="Komitmen ESG menjadi bagian inti dari setiap proyek MPU — dari desain hingga handover."
      />

      <section className="section-y">
        <div className="container-page grid gap-6 md:grid-cols-3">
          {PILLARS.map((p) => (
            <Card key={p.title} className="border-border/60">
              <CardContent className="p-7">
                <div className="grid size-12 place-items-center rounded-md bg-accent text-accent-foreground">
                  <p.icon className="size-5" />
                </div>
                <h3 className="mt-5 text-lg font-bold">{p.title}</h3>
                <p className="mt-2 text-muted-foreground">{p.desc}</p>
                <ul className="mt-4 list-disc space-y-1.5 pl-5 text-sm text-muted-foreground">
                  {p.items.map((i) => (
                    <li key={i}>{i}</li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="section-y bg-surface">
        <div className="container-page">
          <div className="max-w-2xl">
            <span className="eyebrow">CSR</span>
            <h2 className="mt-3 text-3xl font-bold md:text-4xl">
              Inisiatif tanggung jawab sosial kami.
            </h2>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {CSR.map((c) => (
              <Card key={c.title} className="border-border/60">
                <CardContent className="p-7">
                  <div className="grid size-11 place-items-center rounded-md bg-primary text-primary-foreground">
                    <HeartHandshake className="size-5" />
                  </div>
                  <h3 className="mt-4 text-lg font-bold">{c.title}</h3>
                  <p className="mt-2 text-muted-foreground">{c.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
