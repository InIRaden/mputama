import { createFileRoute } from "@tanstack/react-router";
import { Target, Eye, Award, Users, Building2, ShieldCheck } from "lucide-react";
import { SiteLayout, PageHeader } from "@/components/site/SiteLayout";
import { Card, CardContent } from "@/components/ui/card";
import { CERTIFICATIONS, LEADERSHIP, COMPANY } from "@/lib/site-data";
import teamImg from "@/assets/about-team.jpg";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "Tentang Kami — PT Mahesa Pilar Utama" },
      {
        name: "description",
        content: "Profil, sejarah, visi misi, kepemimpinan, dan sertifikasi PT Mahesa Pilar Utama.",
      },
      { property: "og:title", content: "Tentang PT Mahesa Pilar Utama" },
      {
        property: "og:description",
        content: "Lebih dari 16 tahun pengalaman membangun proyek strategis nasional.",
      },
    ],
  }),
  component: AboutPage,
});

const VALUES = [
  {
    icon: ShieldCheck,
    title: "Integrity",
    desc: "Menjunjung etika, transparansi, dan governance dalam setiap keputusan.",
  },
  { icon: Award, title: "Excellence", desc: "Standar mutu kelas dunia, di setiap tahap proyek." },
  {
    icon: Users,
    title: "Collaboration",
    desc: "Kemitraan jangka panjang dengan klien, vendor, dan komunitas.",
  },
  {
    icon: Building2,
    title: "Sustainability",
    desc: "Membangun yang berdampak baik bagi lingkungan dan generasi mendatang.",
  },
];

const HISTORY = [
  { year: "2008", text: "Didirikan di Jakarta dengan fokus general contractor menengah." },
  { year: "2012", text: "Memperoleh kualifikasi Besar B2 LPJK dan memulai proyek infrastruktur." },
  { year: "2016", text: "Ekspansi ke layanan EPC untuk sektor migas dan petrokimia." },
  { year: "2019", text: "Menjadi mitra strategis BUMN energi dan kementerian PUPR." },
  { year: "2022", text: "Meluncurkan ESG Roadmap dan target net-zero 2045." },
  { year: "2025", text: "Mengelola portofolio aktif >Rp 22 triliun di seluruh Indonesia." },
];

function AboutPage() {
  return (
    <SiteLayout>
      <PageHeader
        eyebrow="Tentang Kami"
        title="16 tahun mendedikasikan rekayasa terbaik untuk Indonesia."
        description={COMPANY.description}
      />

      {/* Intro */}
      <section className="section-y">
        <div className="container-page grid gap-12 lg:grid-cols-2 lg:items-center">
          <img
            src={teamImg}
            alt="Engineering team on site"
            width={1280}
            height={800}
            loading="lazy"
            className="rounded-xl object-cover shadow-[var(--shadow-card)]"
          />
          <div>
            <span className="eyebrow">Profil Perusahaan</span>
            <h2 className="mt-3 text-3xl font-bold md:text-4xl">
              Perusahaan rekayasa nasional dengan jejak proyek strategis.
            </h2>
            <p className="mt-5 text-muted-foreground leading-relaxed">
              {COMPANY.name} berkantor pusat di Jakarta dan beroperasi di 34 provinsi melalui
              jaringan project office. Dengan lebih dari 1.800 profesional, kami mengintegrasikan
              kemampuan engineering, procurement, dan construction untuk klien BUMN, kementerian,
              dan swasta nasional.
            </p>
          </div>
        </div>
      </section>

      {/* Vision & Mission */}
      <section className="section-y bg-surface">
        <div className="container-page grid gap-6 md:grid-cols-2">
          <Card>
            <CardContent className="p-8">
              <div className="grid size-12 place-items-center rounded-md bg-accent text-accent-foreground">
                <Eye className="size-5" />
              </div>
              <h3 className="mt-5 text-xl font-bold">Visi</h3>
              <p className="mt-2 text-muted-foreground">
                Menjadi mitra rekayasa dan konstruksi terpercaya di Asia Tenggara yang mendorong
                pembangunan berkelanjutan.
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-8">
              <div className="grid size-12 place-items-center rounded-md bg-primary text-primary-foreground">
                <Target className="size-5" />
              </div>
              <h3 className="mt-5 text-xl font-bold">Misi</h3>
              <ul className="mt-2 list-disc space-y-1.5 pl-5 text-muted-foreground">
                <li>Mengeksekusi proyek dengan standar mutu dan QHSE kelas dunia.</li>
                <li>Mengembangkan SDM dan teknologi rekayasa unggulan.</li>
                <li>Menciptakan nilai berkelanjutan bagi seluruh pemangku kepentingan.</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Core Values */}
      <section className="section-y">
        <div className="container-page">
          <div className="max-w-2xl">
            <span className="eyebrow">Nilai Inti</span>
            <h2 className="mt-3 text-3xl font-bold md:text-4xl">
              Empat prinsip yang memandu kami.
            </h2>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map((v) => (
              <Card key={v.title} className="border-border/60">
                <CardContent className="p-6">
                  <div className="grid size-11 place-items-center rounded-md bg-primary text-primary-foreground">
                    <v.icon className="size-5" />
                  </div>
                  <h3 className="mt-4 font-bold">{v.title}</h3>
                  <p className="mt-1.5 text-sm text-muted-foreground">{v.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* History timeline */}
      <section className="section-y bg-surface">
        <div className="container-page">
          <div className="max-w-2xl">
            <span className="eyebrow">Sejarah</span>
            <h2 className="mt-3 text-3xl font-bold md:text-4xl">
              Perjalanan kami sejak {COMPANY.founded}.
            </h2>
          </div>
          <ol className="mt-10 relative border-s-2 border-accent/30 space-y-8 ps-6">
            {HISTORY.map((h) => (
              <li key={h.year} className="relative">
                <span className="absolute -start-[34px] grid size-6 place-items-center rounded-full bg-accent text-[10px] font-bold text-accent-foreground ring-4 ring-background">
                  ●
                </span>
                <div className="text-2xl font-bold text-primary">{h.year}</div>
                <p className="mt-1 text-muted-foreground">{h.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Leadership */}
      <section className="section-y">
        <div className="container-page">
          <div className="max-w-2xl">
            <span className="eyebrow">Kepemimpinan</span>
            <h2 className="mt-3 text-3xl font-bold md:text-4xl">Dewan komisaris & direksi.</h2>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {LEADERSHIP.map((l) => (
              <Card key={l.name} className="border-border/60">
                <CardContent className="flex items-center gap-4 p-5">
                  <div className="grid size-14 place-items-center rounded-full bg-primary text-lg font-bold text-primary-foreground">
                    {l.name.split(" ").slice(-2, -1)[0]?.[0] ?? "M"}
                  </div>
                  <div>
                    <div className="font-semibold">{l.name}</div>
                    <div className="text-sm text-muted-foreground">{l.role}</div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Certifications */}
      <section className="section-y bg-surface">
        <div className="container-page">
          <div className="max-w-2xl">
            <span className="eyebrow">Sertifikasi & Akreditasi</span>
            <h2 className="mt-3 text-3xl font-bold md:text-4xl">
              Komitmen mutu yang dapat diaudit.
            </h2>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {CERTIFICATIONS.map((c) => (
              <Card key={c.name} className="border-border/60">
                <CardContent className="p-6">
                  <div className="text-xs font-semibold uppercase tracking-wider text-accent">
                    Certified
                  </div>
                  <div className="mt-2 text-lg font-bold">{c.name}</div>
                  <div className="text-sm text-muted-foreground">{c.desc}</div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
