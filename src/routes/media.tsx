import { createFileRoute } from "@tanstack/react-router";
import { FileText, Image as ImageIcon, Video, Download } from "lucide-react";
import { SiteLayout, PageHeader } from "@/components/site/SiteLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import bridge from "@/assets/project-bridge.jpg";
import industrial from "@/assets/project-industrial.jpg";
import tower from "@/assets/project-tower.jpg";
import team from "@/assets/about-team.jpg";

export const Route = createFileRoute("/media")({
  head: () => ({
    meta: [
      { title: "Media Center — PT Mahesa Pilar Utama" },
      {
        name: "description",
        content: "Galeri perusahaan, video, publikasi, dan annual report MPU.",
      },
      { property: "og:title", content: "Media Center MPU" },
      { property: "og:description", content: "Galeri, video, dan publikasi resmi." },
    ],
  }),
  component: MediaPage,
});

const GALLERY = [
  { src: bridge, alt: "Bridge construction" },
  { src: industrial, alt: "Industrial plant" },
  { src: tower, alt: "High-rise tower" },
  { src: team, alt: "Engineering team" },
  { src: bridge, alt: "Toll road" },
  { src: industrial, alt: "Petrochemical" },
];

const PUBLICATIONS = [
  {
    title: "Annual Report 2024",
    desc: "Laporan tahunan lengkap kinerja keuangan dan operasional.",
    icon: FileText,
  },
  {
    title: "Sustainability Report 2024",
    desc: "Pencapaian ESG dan roadmap net-zero.",
    icon: FileText,
  },
  { title: "Company Profile 2025", desc: "Profil perusahaan terbaru dalam PDF.", icon: FileText },
  {
    title: "Investor Presentation Q3 2025",
    desc: "Materi presentasi untuk investor dan analyst.",
    icon: FileText,
  },
];

function MediaPage() {
  return (
    <SiteLayout>
      <PageHeader
        eyebrow="Media Center"
        title="Galeri, video, dan publikasi."
        description="Akses materi media resmi MPU untuk jurnalis, investor, dan publik."
      />

      <section className="section-y">
        <div className="container-page">
          <div className="flex items-center gap-3">
            <ImageIcon className="size-5 text-accent" />
            <h2 className="text-2xl font-bold">Galeri Foto</h2>
          </div>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 md:grid-cols-3">
            {GALLERY.map((g, i) => (
              <div key={i} className="group overflow-hidden rounded-md">
                <img
                  src={g.src}
                  alt={g.alt}
                  width={1280}
                  height={800}
                  loading="lazy"
                  className="aspect-[4/3] size-full object-cover transition duration-700 group-hover:scale-105"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-y bg-surface">
        <div className="container-page">
          <div className="flex items-center gap-3">
            <Video className="size-5 text-accent" />
            <h2 className="text-2xl font-bold">Video Korporat</h2>
          </div>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            {[1, 2].map((i) => (
              <Card key={i} className="overflow-hidden border-border/60">
                <div className="grid aspect-video place-items-center bg-primary text-primary-foreground">
                  <Video className="size-12 opacity-50" />
                </div>
                <CardContent className="p-5">
                  <h3 className="font-bold">
                    {i === 1
                      ? "MPU Corporate Profile 2025"
                      : "Tol Trans-Sumatera: Behind The Build"}
                  </h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {i === 1 ? "Profil perusahaan 4 menit." : "Dokumenter eksekusi proyek 8 menit."}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="section-y">
        <div className="container-page">
          <div className="flex items-center gap-3">
            <FileText className="size-5 text-accent" />
            <h2 className="text-2xl font-bold">Publikasi & Annual Report</h2>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {PUBLICATIONS.map((p) => (
              <Card key={p.title} className="border-border/60">
                <CardContent className="flex items-center justify-between gap-4 p-6">
                  <div className="flex items-start gap-4">
                    <div className="grid size-12 shrink-0 place-items-center rounded-md bg-primary text-primary-foreground">
                      <p.icon className="size-5" />
                    </div>
                    <div>
                      <div className="font-bold">{p.title}</div>
                      <div className="text-sm text-muted-foreground">{p.desc}</div>
                    </div>
                  </div>
                  <Button variant="outline" size="sm">
                    <Download className="mr-1.5 size-4" /> PDF
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
