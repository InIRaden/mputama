import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ContentImage } from "@/components/site/ContentImage";
import { RichContent } from "@/components/site/RichContent";
import { getArticleBySlug, getPageSeo } from "@/lib/content.functions";
import { articleVisual } from "@/lib/content-visuals";
import { safePublicUrl } from "@/lib/safe-url";

export const Route = createFileRoute("/news/$slug")({
  loader: async ({ params }) => {
    const [article, seo] = await Promise.all([
      getArticleBySlug({ data: { slug: params.slug } }),
      getPageSeo({ data: { path: `/news/${params.slug}` } }),
    ]);
    if (!article) throw notFound();
    return { article, seo };
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: loaderData.seo?.title || `${loaderData.article.title} — MPU` },
          {
            name: "description",
            content: loaderData.seo?.description || loaderData.article.excerpt,
          },
          { property: "og:title", content: loaderData.seo?.title || loaderData.article.title },
          {
            property: "og:description",
            content: loaderData.seo?.description || loaderData.article.excerpt,
          },
          ...(loaderData.seo?.keywords
            ? [{ name: "keywords", content: loaderData.seo.keywords }]
            : []),
          ...(loaderData.seo?.no_index ? [{ name: "robots", content: "noindex, nofollow" }] : []),
          ...(safePublicUrl(loaderData.seo?.og_image_url || loaderData.article.image_url, false)
            ? [
                {
                  property: "og:image",
                  content: safePublicUrl(
                    loaderData.seo?.og_image_url || loaderData.article.image_url,
                    false,
                  ),
                },
              ]
            : []),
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
          {new Date(article.published_at).toLocaleDateString("id-ID", { dateStyle: "long" })} ·{" "}
          {article.author}
        </div>
        <ContentImage
          src={articleVisual(article.slug, article.image_url)}
          alt={article.title}
          width={1280}
          height={800}
          className="mt-8 aspect-video w-full rounded-lg object-cover"
        />
        <div className="prose prose-lg mt-8 max-w-none text-foreground">
          <p className="text-lg leading-relaxed text-muted-foreground">{article.excerpt}</p>
          <RichContent value={article.content} className="mt-6 leading-relaxed" />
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
