import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Clock, Mail, MapPin, MessageCircle, Phone, Send } from "lucide-react";
import { SiteLayout, PageHeader } from "@/components/site/SiteLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { getSiteSettings, submitContactMessage } from "@/lib/content.functions";

export const Route = createFileRoute("/contact")({
  loader: () => getSiteSettings(),
  component: ContactPage,
});

function ContactPage() {
  const { settings } = Route.useLoaderData();
  const [loading, setLoading] = useState(false);
  const mapUrl =
    /^https:\/\/(?:www\.)?(?:google\.com|maps\.google\.com|openstreetmap\.org|www\.openstreetmap\.org)\//i.test(
      settings.maps_embed_url,
    )
      ? settings.maps_embed_url
      : "";

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);

    try {
      const formElement = e.target as HTMLFormElement;
      const formData = new FormData(formElement);

      const result = await submitContactMessage({
        data: {
          name: formData.get("name") as string,
          email: formData.get("email") as string,
          phone: (formData.get("phone") as string) || undefined,
          company: (formData.get("company") as string) || undefined,
          subject: formData.get("subject") as string,
          message: formData.get("message") as string,
          website: (formData.get("website") as string) || undefined,
        },
      });

      // Reset form
      formElement.reset();

      // Show success messages
      toast.success("Pesan berhasil terkirim!", {
        description: result.message,
        duration: 5000,
      });
    } catch (error) {
      console.error("Submit error:", error);
      toast.error(error instanceof Error ? error.message : "Gagal mengirim pesan", {
        duration: 5000,
      });
    } finally {
      setLoading(false);
    }
  }
  return (
    <SiteLayout>
      <PageHeader
        eyebrow="Kontak"
        title="Mari diskusikan proyek Anda."
        description="Sampaikan kebutuhan pemasangan, perbaikan, atau pemeliharaan jaringan listrik kepada tim kami."
      />

      <section className="section-y">
        <div className="container-page grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <span className="eyebrow">Hubungi Langsung</span>
            <h2 className="mt-2 text-2xl font-bold md:text-3xl">Informasi Kontak</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Tim kami siap membantu konsultasi teknis, penawaran pekerjaan, maupun kerja sama
              proyek.
            </p>
            <div className="mt-6 space-y-3 text-sm">
              {settings.contact_address && (
                <div className="flex items-start gap-3.5 rounded-xl border border-border/70 bg-surface p-4">
                  <div className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground">
                    <MapPin className="size-4 text-accent" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Alamat Kantor
                    </div>
                    <p className="mt-0.5 leading-relaxed text-foreground">
                      {settings.contact_address}
                    </p>
                  </div>
                </div>
              )}
              {settings.contact_phone && (
                <a
                  href={`tel:${settings.contact_phone}`}
                  className="flex items-center gap-3.5 rounded-xl border border-border/70 bg-surface p-4 transition-colors hover:border-accent"
                >
                  <div className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground">
                    <Phone className="size-4 text-accent" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Telepon
                    </div>
                    <div className="mt-0.5 font-medium text-foreground">
                      {settings.contact_phone}
                    </div>
                  </div>
                </a>
              )}
              {settings.contact_email && (
                <a
                  href={`mailto:${settings.contact_email}`}
                  className="flex items-center gap-3.5 rounded-xl border border-border/70 bg-surface p-4 transition-colors hover:border-accent"
                >
                  <div className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground">
                    <Mail className="size-4 text-accent" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Email
                    </div>
                    <div className="mt-0.5 font-medium text-foreground">
                      {settings.contact_email}
                    </div>
                  </div>
                </a>
              )}
              {settings.contact_whatsapp && (
                <a
                  href={`https://wa.me/${settings.contact_whatsapp.replace(/[^\d]/g, "")}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-3.5 rounded-xl border border-border/70 bg-surface p-4 transition-colors hover:border-accent"
                >
                  <div className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground">
                    <MessageCircle className="size-4 text-accent" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      WhatsApp
                    </div>
                    <div className="mt-0.5 font-medium text-foreground">
                      {settings.contact_whatsapp}
                    </div>
                  </div>
                </a>
              )}
              {settings.office_hours && (
                <div className="flex items-center gap-3.5 rounded-xl border border-border/70 bg-surface p-4">
                  <div className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground">
                    <Clock className="size-4 text-accent" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Jam Layanan
                    </div>
                    <div className="mt-0.5 font-medium text-foreground">
                      {settings.office_hours}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-7">
            <Card className="border-border/70 shadow-[var(--shadow-card)]">
              <CardContent className="p-7 md:p-10">
                <h2 className="text-2xl font-bold">Kirim Pesan</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Isi formulir berikut agar tim kami dapat mempelajari kebutuhan Anda.
                </p>
                <form className="mt-6 grid gap-4" onSubmit={onSubmit}>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Nama Lengkap" name="name" required />
                    <Field label="Email" name="email" type="email" required />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Perusahaan" name="company" />
                    <Field label="Telepon" name="phone" />
                  </div>
                  <Field label="Subjek" name="subject" required />
                  <div className="hidden" aria-hidden="true">
                    <Label htmlFor="website">Website</Label>
                    <Input id="website" name="website" tabIndex={-1} autoComplete="off" />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="message">Pesan</Label>
                    <Textarea
                      id="message"
                      name="message"
                      rows={5}
                      required
                      placeholder="Ceritakan kebutuhan proyek Anda…"
                    />
                  </div>
                  <Button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-accent text-accent-foreground hover:bg-accent/90 sm:w-auto"
                  >
                    {loading ? (
                      "Mengirim…"
                    ) : (
                      <>
                        Kirim Pesan <Send className="ml-2 size-4" />
                      </>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {mapUrl && (
        <section className="section-y bg-surface">
          <div className="container-page">
            <div className="aspect-[21/9] w-full overflow-hidden rounded-lg border border-border">
              <iframe
                title="Lokasi kantor pusat MPU"
                src={mapUrl}
                className="size-full"
                loading="lazy"
              />
            </div>
          </div>
        </section>
      )}
    </SiteLayout>
  );
}

function Field({
  label,
  name,
  type = "text",
  required,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={name}>
        {label}
        {required && <span className="text-destructive"> *</span>}
      </Label>
      <Input id={name} name={name} type={type} required={required} />
    </div>
  );
}
