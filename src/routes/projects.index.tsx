import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { SiteLayout, PageHeader } from "@/components/site/SiteLayout";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { PROJECTS, PROJECT_CATEGORIES } from "@/lib/site-data";

export const Route = createFileRoute("/projects/")({
  head: () => ({
    meta: [
      { title: "Portfolio Proyek — PT Mahesa Pilar Utama" },
      {
        name: "description",
        content:
          "Telusuri 240+ proyek strategis MPU di seluruh Indonesia berdasarkan kategori, tahun, dan lokasi.",
      },
      { property: "og:title", content: "Portfolio Proyek MPU" },
      { property: "og:description", content: "Karya yang menggerakkan Indonesia." },
    ],
  }),
  component: ProjectsPage,
});

function ProjectsPage() {
  const [cat, setCat] = useState<(typeof PROJECT_CATEGORIES)[number]>("All");
  const [q, setQ] = useState("");
  const filtered = useMemo(
    () =>
      PROJECTS.filter(
        (p) =>
          (cat === "All" || p.category === cat) &&
          (q.trim() === "" ||
            `${p.name} ${p.client} ${p.location}`.toLowerCase().includes(q.toLowerCase())),
      ),
    [cat, q],
  );
  return (
    <SiteLayout>
      <PageHeader
        eyebrow="Portfolio"
        title="Proyek Pilihan Kami."
        description="Eksekusi proyek strategis di sektor infrastruktur, konstruksi, dan EPC."
      />
      <section className="section-y">
        <div className="container-page">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap gap-2">
              {PROJECT_CATEGORIES.map((c) => (
                <button
                  key={c}
                  onClick={() => setCat(c)}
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
                placeholder="Cari proyek, klien, lokasi…"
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
                    <img
                      src={p.image}
                      alt={p.name}
                      width={1280}
                      height={800}
                      loading="lazy"
                      className="size-full object-cover transition duration-700 group-hover:scale-105"
                    />
                    <Badge className="absolute left-4 top-4 bg-accent text-accent-foreground hover:bg-accent">
                      {p.category}
                    </Badge>
                  </div>
                  <CardContent className="p-6">
                    <div className="text-xs uppercase tracking-wider text-muted-foreground">
                      {p.client} · {p.year}
                    </div>
                    <h3 className="mt-2 text-lg font-bold leading-snug group-hover:text-accent">
                      {p.name}
                    </h3>
                    <p className="mt-2 text-sm text-muted-foreground">{p.location}</p>
                    <p className="mt-3 text-sm font-semibold text-primary">{p.value}</p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
          {filtered.length === 0 && (
            <div className="mt-16 text-center text-muted-foreground">
              Tidak ada proyek yang cocok dengan pencarian.
            </div>
          )}
        </div>
      </section>
    </SiteLayout>
  );
}
