import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ARTICLES } from "@/lib/site-data";

export const Route = createFileRoute("/news/$slug")({
  loader: ({ params }) => {
    const article = ARTICLES.find((a) => a.slug === params.slug);
    if (!article) throw notFound();
    return { article };
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.article.title} — MPU` },
          { name: "description", content: loaderData.article.excerpt },
          { property: "og:title", content: loaderData.article.title },
          { property: "og:description", content: loaderData.article.excerpt },
          { property: "og:image", content: loaderData.article.image },
        ]
      : [],
  }),
  notFoundComponent: () => (
    <SiteLayout>
      <div className="container-page py-24 text-center">
        <h1 className="text-2xl font-bold">Artikel tidak ditemukan</h1>
        <Button asChild className="mt-6">
          <Link to="/news">Kembali ke Berita</Link>
        </Button>
      </div>
    </SiteLayout>
  ),
  component: ArticleDetail,
});

function ArticleDetail() {
  const { article } = Route.useLoaderData();
  return (
    <SiteLayout>
      <article className="container-page max-w-3xl py-16 md:py-24">
        <Badge variant="outline" className="border-accent text-accent">
          {article.category}
        </Badge>
        <h1 className="mt-4 text-3xl font-bold leading-tight md:text-5xl">{article.title}</h1>
        <div className="mt-4 text-sm text-muted-foreground">
          {new Date(article.date).toLocaleDateString("id-ID", { dateStyle: "long" })} ·{" "}
          {article.author}
        </div>
        <img
          src={article.image}
          alt={article.title}
          width={1280}
          height={800}
          className="mt-8 aspect-video w-full rounded-lg object-cover"
        />
        <div className="prose prose-lg mt-8 max-w-none text-foreground">
          <p className="text-lg leading-relaxed text-muted-foreground">{article.excerpt}</p>
          <p className="mt-6 leading-relaxed">
            PT Mahesa Pilar Utama terus berkomitmen menghadirkan eksekusi proyek bertaraf
            internasional dengan standar QHSE yang ketat. Pencapaian ini merupakan buah dari
            kolaborasi seluruh tim, mitra, dan klien strategis kami di seluruh Indonesia.
          </p>
          <p className="mt-4 leading-relaxed">
            Ke depan, perusahaan akan memperluas kapabilitas digital melalui adopsi Building
            Information Modeling (BIM), digital twin, dan teknologi konstruksi modular untuk
            meningkatkan produktivitas dan keberlanjutan proyek.
          </p>
        </div>
        <div className="mt-12">
          <Button asChild variant="ghost">
            <Link to="/news">
              <ArrowLeft className="mr-2 size-4" /> Semua Berita
            </Link>
          </Button>
        </div>
      </article>
    </SiteLayout>
  );
}
