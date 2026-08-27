import { createFileRoute } from "@tanstack/react-router";
import { FileText, Image as ImageIcon, Video, Download } from "lucide-react";
import { SiteLayout, PageHeader } from "@/components/site/SiteLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ContentImage } from "@/components/site/ContentImage";
import { listPublicMedia } from "@/lib/content.functions";
import { safePublicUrl } from "@/lib/safe-url";

export const Route = createFileRoute("/media")({
  loader: () => listPublicMedia(),
  component: MediaPage,
});

function MediaPage() {
  const media = Route.useLoaderData();
  const publishedMedia = media.filter((item) => safePublicUrl(item.public_url, false));
  const gallery = publishedMedia.filter((item) => item.folder === "gallery");
  const videos = publishedMedia.filter((item) => item.folder === "video");
  const publications = publishedMedia.filter((item) => item.folder === "publication");
  return (
    <SiteLayout>
      <PageHeader
        eyebrow="Media Center"
        title="Galeri, video, dan publikasi."
        description="Materi resmi perusahaan akan ditampilkan setelah tersedia dan disetujui untuk dipublikasikan."
      />

      {gallery.length > 0 && (
        <section className="section-y">
          <div className="container-page">
            <div className="flex items-center gap-3">
              <ImageIcon className="size-5 text-accent" />
              <h2 className="text-2xl font-bold">Galeri Foto</h2>
            </div>
            <div className="mt-6 grid gap-3 sm:grid-cols-2 md:grid-cols-3">
              {gallery.map((item) => (
                <div key={item.id} className="group overflow-hidden rounded-md">
                  <ContentImage
                    src={item.public_url}
                    alt={item.alt_text || item.file_name}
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
      )}

      {videos.length > 0 && (
        <section className="section-y bg-surface">
          <div className="container-page">
            <div className="flex items-center gap-3">
              <Video className="size-5 text-accent" />
              <h2 className="text-2xl font-bold">Video Korporat</h2>
            </div>
            <div className="mt-6 grid gap-6 md:grid-cols-2">
              {videos.map((item) => (
                <Card key={item.id} className="overflow-hidden border-border/60">
                  <video className="aspect-video w-full bg-primary" controls preload="metadata">
                    <source
                      src={safePublicUrl(item.public_url, false)}
                      type={item.mime_type || undefined}
                    />
                    Browser Anda tidak mendukung pemutar video.
                  </video>
                  <CardContent className="p-5">
                    <h3 className="font-bold">{item.alt_text || item.file_name}</h3>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      )}

      {publications.length > 0 && (
        <section className="section-y">
          <div className="container-page">
            <div className="flex items-center gap-3">
              <FileText className="size-5 text-accent" />
              <h2 className="text-2xl font-bold">Publikasi & Annual Report</h2>
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {publications.map((item) => (
                <Card key={item.id} className="border-border/60">
                  <CardContent className="flex items-center justify-between gap-4 p-6">
                    <div className="flex items-start gap-4">
                      <div className="grid size-12 shrink-0 place-items-center rounded-md bg-primary text-primary-foreground">
                        <FileText className="size-5" />
                      </div>
                      <div>
                        <div className="font-bold">{item.alt_text || item.file_name}</div>
                      </div>
                    </div>
                    <Button asChild variant="outline" size="sm">
                      <a
                        href={safePublicUrl(item.public_url, false)}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <Download className="mr-1.5 size-4" /> Unduh
                      </a>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      )}
      {publishedMedia.length === 0 && (
        <section className="section-y">
          <div className="container-page rounded-lg border border-dashed border-border px-6 py-16 text-center text-muted-foreground">
            Belum ada materi media yang dipublikasikan.
          </div>
        </section>
      )}
    </SiteLayout>
  );
}
