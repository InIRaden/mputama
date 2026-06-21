import { createFileRoute, Link } from "@tanstack/react-router";
import { MapPin, Briefcase, Clock } from "lucide-react";
import { SiteLayout, PageHeader } from "@/components/site/SiteLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { JOBS } from "@/lib/site-data";

export const Route = createFileRoute("/careers")({
  head: () => ({
    meta: [
      { title: "Karir — PT Mahesa Pilar Utama" },
      { name: "description", content: "Bergabung dengan 1.800+ profesional MPU. Lowongan engineering, project management, QHSE, dan lainnya." },
      { property: "og:title", content: "Karir di MPU" },
      { property: "og:description", content: "Bangun karier di proyek-proyek strategis nasional." },
    ],
  }),
  component: CareersPage,
});

function CareersPage() {
  return (
    <SiteLayout>
      <PageHeader
        eyebrow="Karir"
        title="Bangun karier di proyek strategis nasional."
        description="Kami mencari profesional yang berani membangun, berinovasi, dan menjunjung tinggi mutu serta keselamatan."
      />

      <section className="section-y">
        <div className="container-page">
          <div className="flex items-end justify-between">
            <div>
              <span className="eyebrow">Lowongan Aktif</span>
              <h2 className="mt-3 text-3xl font-bold">{JOBS.length} posisi terbuka</h2>
            </div>
          </div>
          <div className="mt-8 space-y-3">
            {JOBS.map((j) => (
              <Card key={j.slug} className="border-border/60 transition hover:border-accent">
                <CardContent className="flex flex-col gap-4 p-6 md:flex-row md:items-center md:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="outline" className="border-accent text-accent">{j.department}</Badge>
                      <Badge variant="secondary">{j.type}</Badge>
                    </div>
                    <h3 className="mt-2 text-lg font-bold">{j.title}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{j.description}</p>
                    <div className="mt-3 flex flex-wrap gap-4 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1"><MapPin className="size-3.5" />{j.location}</span>
                      <span className="inline-flex items-center gap-1"><Briefcase className="size-3.5" />{j.department}</span>
                      <span className="inline-flex items-center gap-1"><Clock className="size-3.5" />Diposting {new Date(j.posted).toLocaleDateString("id-ID", { dateStyle: "medium" })}</span>
                    </div>
                  </div>
                  <Button asChild className="bg-accent text-accent-foreground hover:bg-accent/90 md:shrink-0">
                    <Link to="/contact">Lamar Sekarang</Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="section-y bg-surface">
        <div className="container-page">
          <div className="max-w-2xl">
            <span className="eyebrow">Mengapa MPU</span>
            <h2 className="mt-3 text-3xl font-bold md:text-4xl">Tempat berkarya bagi profesional terbaik.</h2>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              { title: "Proyek Berskala Nasional", desc: "Terlibat dalam proyek tol, EPC, dan gedung pencakar langit." },
              { title: "Pengembangan SDM", desc: "Sertifikasi profesional, training internal, dan jenjang karir jelas." },
              { title: "Kultur Keselamatan", desc: "QHSE sebagai prioritas — zero harm budaya kerja kami." },
            ].map((x) => (
              <Card key={x.title} className="border-border/60"><CardContent className="p-7">
                <h3 className="text-lg font-bold">{x.title}</h3>
                <p className="mt-2 text-muted-foreground">{x.desc}</p>
              </CardContent></Card>
            ))}
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
