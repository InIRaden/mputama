import { createFileRoute } from "@tanstack/react-router";
import { Leaf, Users, Scale, HeartHandshake } from "lucide-react";
import { SiteLayout, PageHeader } from "@/components/site/SiteLayout";
import { Card, CardContent } from "@/components/ui/card";
import { getSiteSettings } from "@/lib/content.functions";
import { ContentImage } from "@/components/site/ContentImage";
import { solarSustainabilityImage } from "@/lib/content-visuals";

export const Route = createFileRoute("/sustainability")({
  loader: () => getSiteSettings(),
  component: SustainabilityPage,
});

const PILLAR_ICONS = [Leaf, Users, Scale];

function SustainabilityPage() {
  const { settings } = Route.useLoaderData();
  const pillars = settings.sustainability_pillars;
  const csr = settings.csr_programs;
  return (
    <SiteLayout>
      <PageHeader
        eyebrow="Sustainability"
        title="Informasi keberlanjutan perusahaan."
        description="Prinsip keselamatan, efisiensi energi, dan tata kelola yang kami bangun seiring pertumbuhan perusahaan."
      />

      <section className="section-y pb-0">
        <div className="container-page grid gap-8 lg:grid-cols-2 lg:items-center">
          <ContentImage
            src={solarSustainabilityImage}
            alt="Ilustrasi sistem energi surya dan penyimpanan daya"
            width={1280}
            height={800}
            className="aspect-[16/10] w-full rounded-xl object-cover shadow-[var(--shadow-card)]"
          />
          <div>
            <span className="eyebrow">Pendekatan Kami</span>
            <h2 className="mt-3 text-3xl font-bold">Bertanggung jawab sejak tahap perencanaan.</h2>
            <p className="mt-4 leading-relaxed text-muted-foreground">
              Sebagai perusahaan baru, kami tidak mengklaim target atau pencapaian keberlanjutan
              yang belum diukur. Fokus kami adalah membangun kebiasaan kerja yang aman, efisien,
              terdokumentasi, dan dapat dipertanggungjawabkan.
            </p>
          </div>
        </div>
      </section>

      {pillars.length > 0 && (
        <section className="section-y">
          <div className="container-page grid gap-6 md:grid-cols-3">
            {pillars.map((p, index) => {
              const Icon = PILLAR_ICONS[index % PILLAR_ICONS.length];
              return (
                <Card key={p.title} className="border-border/60">
                  <CardContent className="p-7">
                    <div className="grid size-12 place-items-center rounded-md bg-accent text-accent-foreground">
                      <Icon className="size-5" />
                    </div>
                    <h3 className="mt-5 text-lg font-bold">{p.title}</h3>
                    <p className="mt-2 text-muted-foreground">{p.desc}</p>
                    <ul className="mt-4 list-disc space-y-1.5 pl-5 text-sm text-muted-foreground">
                      {(p.items ?? []).map((i) => (
                        <li key={i}>{i}</li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>
      )}

      {csr.length > 0 && (
        <section className="section-y bg-surface">
          <div className="container-page">
            <div className="max-w-2xl">
              <span className="eyebrow">CSR</span>
              <h2 className="mt-3 text-3xl font-bold md:text-4xl">
                Inisiatif tanggung jawab sosial kami.
              </h2>
            </div>
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {csr.map((c) => (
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
      )}
      {pillars.length === 0 && csr.length === 0 && (
        <section className="section-y">
          <div className="container-page rounded-lg border border-dashed border-border px-6 py-16 text-center text-muted-foreground">
            Informasi keberlanjutan sedang disiapkan.
          </div>
        </section>
      )}
    </SiteLayout>
  );
}
