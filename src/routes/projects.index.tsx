import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { SiteLayout, PageHeader } from "@/components/site/SiteLayout";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { ContentImage } from "@/components/site/ContentImage";
import { listProjects } from "@/lib/content.functions";
import { isFounderExperience, projectVisual } from "@/lib/content-visuals";

export const Route = createFileRoute("/projects/")({
  loader: () => listProjects(),
  component: ProjectsPage,
});

function displayProjectCategory(project: { name: string; slug: string; category: string }) {
  return isFounderExperience(project) ? "Pengalaman Pendiri" : project.category;
}

function ProjectsPage() {
  const projects = Route.useLoaderData();
  const categories = useMemo(
    () => ["Semua", ...new Set(projects.map(displayProjectCategory).filter(Boolean))],
    [projects],
  );
  const [cat, setCat] = useState("Semua");
  const [q, setQ] = useState("");
  const filtered = useMemo(
    () =>
      projects.filter(
        (p) =>
          (cat === "Semua" || displayProjectCategory(p) === cat) &&
          (q.trim() === "" ||
            `${p.name} ${p.client} ${p.location} ${p.scope}`
              .toLowerCase()
              .includes(q.toLowerCase())),
      ),
    [cat, q, projects],
  );
  return (
    <SiteLayout>
      <PageHeader
        eyebrow="Pengalaman & Kapabilitas"
        title="Pengalaman pendiri di bidang kelistrikan."
        description="Informasi berikut menggambarkan pengalaman pribadi pendiri sebelum perusahaan berdiri dan tidak dinyatakan sebagai proyek PT Mahesa Pilar Utama."
      />
      <section className="section-y">
        <div className="container-page">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap gap-2">
              {categories.map((c) => (
                <button
                  key={c}
                  onClick={() => setCat(c)}
                  type="button"
                  aria-pressed={cat === c}
                  className={[
                    "rounded-full border px-4 py-1.5 text-sm font-medium transition",
                    cat === c
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border text-muted-foreground hover:border-accent hover:text-foreground",
                  ].join(" ")}
                >
                  {c}
                </button>
              ))}
            </div>
            <div className="relative md:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Cari pengalaman atau lingkup…"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((p) => (
              <Link key={p.slug} to="/projects/$slug" params={{ slug: p.slug }} className="group">
                <Card className="h-full overflow-hidden border-border/60 transition hover:shadow-[var(--shadow-card)]">
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <ContentImage
                      src={projectVisual(p.slug, p.image_url)}
                      alt={p.name}
                      width={1280}
                      height={800}
                      loading="lazy"
                      className="size-full object-cover transition duration-700 group-hover:scale-105"
                    />
                    <Badge className="absolute left-4 top-4 bg-accent text-accent-foreground hover:bg-accent">
                      {isFounderExperience(p) ? "Pengalaman Pendiri" : p.category}
                    </Badge>
                  </div>
                  <CardContent className="p-6">
                    <div className="text-xs uppercase tracking-wider text-muted-foreground">
                      {[p.client, p.year].filter(Boolean).join(" · ")}
                    </div>
                    <h3 className="mt-2 text-lg font-bold leading-snug group-hover:text-accent">
                      {p.name}
                    </h3>
                    {p.location && (
                      <p className="mt-2 text-sm text-muted-foreground">{p.location}</p>
                    )}
                    {p.value && (
                      <p className="mt-3 text-sm font-semibold text-primary">{p.value}</p>
                    )}
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
          {filtered.length === 0 && (
            <div className="mt-16 text-center text-muted-foreground">
              {projects.length === 0
                ? "Belum ada proyek perusahaan yang dipublikasikan."
                : "Tidak ada proyek yang cocok dengan pencarian."}
            </div>
          )}
        </div>
      </section>
    </SiteLayout>
  );
}
