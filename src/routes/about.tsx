import { createFileRoute } from "@tanstack/react-router";
import { Target, Eye, Award, Users, Building2, ShieldCheck } from "lucide-react";
import { SiteLayout, PageHeader } from "@/components/site/SiteLayout";
import { Card, CardContent } from "@/components/ui/card";
import { getSiteSettings } from "@/lib/content.functions";
import { ContentImage } from "@/components/site/ContentImage";
import { aboutTeamImage } from "@/lib/content-visuals";

export const Route = createFileRoute("/about")({
  loader: () => getSiteSettings(),
  component: AboutPage,
});

const VALUE_ICONS = [ShieldCheck, Award, Users, Building2];

function AboutPage() {
  const { settings } = Route.useLoaderData();
  const vision = settings.company_vision;
  const mission = settings.company_mission;
  const values = settings.company_values;
  const history = settings.company_history;
  const leadership = settings.company_leadership;
  const certifications = settings.company_certifications;
  const description = settings.company_description;

  const showVisionMission = vision.length > 0 || mission.length > 0;

  return (
    <SiteLayout>
      <PageHeader
        eyebrow="Tentang Kami"
        title="Solusi jaringan listrik yang aman dan bertanggung jawab."
        description={
          description ||
          "PT Mahesa Pilar Utama menyediakan layanan pemasangan, perbaikan, dan pemeliharaan jaringan listrik."
        }
      />

      {/* Intro */}
      <section className="section-y">
        <div className="container-page grid gap-12 lg:grid-cols-2 lg:items-center">
          <ContentImage
            src={settings.about_image_url || aboutTeamImage}
            alt={`Ilustrasi tim ${settings.company_name}`}
            width={1280}
            height={800}
            loading="lazy"
            className="rounded-xl object-cover shadow-[var(--shadow-card)]"
          />
          <div>
            <span className="eyebrow">Profil Perusahaan</span>
            <h2 className="mt-3 text-3xl font-bold md:text-4xl">
              Mengenal {settings.company_name}.
            </h2>
            <p className="mt-5 text-muted-foreground leading-relaxed">{description}</p>
          </div>
        </div>
      </section>

      {/* Vision & Mission */}
      {showVisionMission && (
        <section className="section-y bg-surface">
          <div
            className={`container-page grid gap-6 ${
              vision.length > 0 && mission.length > 0 ? "md:grid-cols-2" : "max-w-3xl"
            }`}
          >
            {vision.length > 0 && (
              <Card className="h-full border-border/70 shadow-xs">
                <CardContent className="p-8">
                  <div className="grid size-12 place-items-center rounded-lg bg-accent text-accent-foreground">
                    <Eye className="size-5" />
                  </div>
                  <h3 className="mt-5 text-xl font-bold">Visi</h3>
                  <p className="mt-2.5 leading-relaxed text-muted-foreground">{vision}</p>
                </CardContent>
              </Card>
            )}
            {mission.length > 0 && (
              <Card className="h-full border-border/70 shadow-xs">
                <CardContent className="p-8">
                  <div className="grid size-12 place-items-center rounded-lg bg-primary text-primary-foreground">
                    <Target className="size-5" />
                  </div>
                  <h3 className="mt-5 text-xl font-bold">Misi</h3>
                  <ul className="mt-2.5 list-disc space-y-2 pl-5 leading-relaxed text-muted-foreground">
                    {mission.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}
          </div>
        </section>
      )}

      {/* Core Values */}
      {values.length > 0 && (
        <section className="section-y">
          <div className="container-page">
            <div className="max-w-2xl">
              <span className="eyebrow">Nilai Inti</span>
              <h2 className="mt-3 text-3xl font-bold md:text-4xl">Prinsip yang memandu kami.</h2>
            </div>
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {values.map((v, i) => {
                const Icon = VALUE_ICONS[i % VALUE_ICONS.length];
                return (
                  <Card key={v.title} className="border-border/60">
                    <CardContent className="p-6">
                      <div className="grid size-11 place-items-center rounded-md bg-primary text-primary-foreground">
                        <Icon className="size-5" />
                      </div>
                      <h3 className="mt-4 font-bold">{v.title}</h3>
                      <p className="mt-1.5 text-sm text-muted-foreground">{v.desc}</p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* History timeline */}
      {history.length > 0 && (
        <section className="section-y bg-surface">
          <div className="container-page">
            <div className="max-w-2xl">
              <span className="eyebrow">Sejarah</span>
              <h2 className="mt-3 text-3xl font-bold md:text-4xl">Perjalanan kami.</h2>
            </div>
            <ol className="relative mt-10 ml-3 space-y-8 border-s-2 border-accent/40 ps-7">
              {history.map((h) => (
                <li key={h.year} className="relative">
                  <span className="absolute -start-[37px] top-1 grid size-5 place-items-center rounded-full bg-accent ring-4 ring-surface">
                    <span className="size-2 rounded-full bg-accent-foreground" />
                  </span>
                  <div className="text-2xl font-bold text-primary">{h.year}</div>
                  <p className="mt-1 leading-relaxed text-muted-foreground">{h.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* Leadership */}
      {leadership.length > 0 && (
        <section className="section-y">
          <div className="container-page">
            <div className="max-w-2xl">
              <span className="eyebrow">Kepemimpinan</span>
              <h2 className="mt-3 text-3xl font-bold md:text-4xl">
                Dewan komisaris &amp; direksi.
              </h2>
            </div>
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {leadership.map((l) => (
                <Card key={l.name} className="border-border/60">
                  <CardContent className="flex items-center gap-4 p-5">
                    <div className="grid size-14 place-items-center rounded-full bg-primary text-lg font-bold text-primary-foreground">
                      {l.name.trim().split(" ").pop()?.[0]?.toUpperCase() ?? "M"}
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
      )}

      {/* Certifications */}
      {certifications.length > 0 && (
        <section className="section-y bg-surface">
          <div className="container-page">
            <div className="max-w-2xl">
              <span className="eyebrow">Sertifikasi &amp; Akreditasi</span>
              <h2 className="mt-3 text-3xl font-bold md:text-4xl">
                Komitmen mutu yang dapat diaudit.
              </h2>
            </div>
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {certifications.map((c) => (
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
      )}
    </SiteLayout>
  );
}
