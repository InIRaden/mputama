import { createFileRoute } from "@tanstack/react-router";
import { Target, Eye, Award, Users, Building2, ShieldCheck } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { SiteLayout, PageHeader } from "@/components/site/SiteLayout";
import { Card, CardContent } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import teamImg from "@/assets/about-team.jpg";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "Tentang Kami — PT Mahesa Pilar Utama" },
      {
        name: "description",
        content:
          "Profil, visi misi, kepemimpinan, dan sertifikasi PT Mahesa Pilar Utama — penyedia layanan engineering dan konstruksi nasional.",
      },
      { property: "og:title", content: "Tentang PT Mahesa Pilar Utama" },
      {
        property: "og:description",
        content:
          "Profil, visi misi, kepemimpinan, dan sertifikasi PT Mahesa Pilar Utama — penyedia layanan engineering dan konstruksi nasional.",
      },
    ],
  }),
  component: AboutPage,
});

const VALUE_ICONS = [ShieldCheck, Award, Users, Building2];

const parseJson = <T>(val: unknown, fallback: T): T => {
  try {
    if (Array.isArray(val)) return val as T;
    if (typeof val === "string") return JSON.parse(val);
    return fallback;
  } catch {
    return fallback;
  }
};

function AboutPage() {
  const { data: rawSettings } = useQuery({
    queryKey: ["site-settings-about"],
    queryFn: async () => {
      const { data } = await supabase.from("site_settings").select("key,value");
      return Object.fromEntries((data ?? []).map((r) => [r.key, r.value]));
    },
    staleTime: 1000 * 60 * 5,
  });

  const vision =
    typeof rawSettings?.company_vision === "string"
      ? rawSettings.company_vision.replace(/^"|"$/g, "")
      : "";
  const mission = parseJson<string[]>(rawSettings?.company_mission, []);
  const values = parseJson<{ title: string; desc: string }[]>(
    rawSettings?.company_values,
    []
  );
  const history = parseJson<{ year: string; text: string }[]>(
    rawSettings?.company_history,
    []
  );
  const leadership = parseJson<{ name: string; role: string }[]>(
    rawSettings?.company_leadership,
    []
  );
  const certifications = parseJson<{ name: string; desc: string }[]>(
    rawSettings?.company_certifications,
    []
  );
  const description =
    typeof rawSettings?.company_description === "string"
      ? rawSettings.company_description.replace(/^"|"$/g, "")
      : "";

  const showVisionMission = vision.length > 0 || mission.length > 0;

  return (
    <SiteLayout>
      <PageHeader
        eyebrow="Tentang Kami"
        title="Rekayasa dan konstruksi untuk pembangunan Indonesia."
        description={
          description ||
          "PT Mahesa Pilar Utama menyediakan layanan engineering, instalasi listrik, infrastruktur tenaga, pengadaan, dan manajemen proyek."
        }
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
              {description ||
                "PT Mahesa Pilar Utama berkantor pusat di Jakarta dan beroperasi di seluruh wilayah Indonesia. Kami mengintegrasikan kemampuan engineering, procurement, dan construction untuk klien BUMN, kementerian, dan swasta nasional."}
            </p>
          </div>
        </div>
      </section>

      {/* Vision & Mission */}
      {showVisionMission && (
        <section className="section-y bg-surface">
          <div className="container-page grid gap-6 md:grid-cols-2">
            {vision.length > 0 && (
              <Card>
                <CardContent className="p-8">
                  <div className="grid size-12 place-items-center rounded-md bg-accent text-accent-foreground">
                    <Eye className="size-5" />
                  </div>
                  <h3 className="mt-5 text-xl font-bold">Visi</h3>
                  <p className="mt-2 text-muted-foreground">{vision}</p>
                </CardContent>
              </Card>
            )}
            {mission.length > 0 && (
              <Card>
                <CardContent className="p-8">
                  <div className="grid size-12 place-items-center rounded-md bg-primary text-primary-foreground">
                    <Target className="size-5" />
                  </div>
                  <h3 className="mt-5 text-xl font-bold">Misi</h3>
                  <ul className="mt-2 list-disc space-y-1.5 pl-5 text-muted-foreground">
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
              <h2 className="mt-3 text-3xl font-bold md:text-4xl">
                Prinsip yang memandu kami.
              </h2>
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
              <h2 className="mt-3 text-3xl font-bold md:text-4xl">
                Perjalanan kami.
              </h2>
            </div>
            <ol className="mt-10 relative border-s-2 border-accent/30 space-y-8 ps-6">
              {history.map((h) => (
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
      )}

      {/* Leadership */}
      {leadership.length > 0 && (
        <section className="section-y">
          <div className="container-page">
            <div className="max-w-2xl">
              <span className="eyebrow">Kepemimpinan</span>
              <h2 className="mt-3 text-3xl font-bold md:text-4xl">Dewan komisaris &amp; direksi.</h2>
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
