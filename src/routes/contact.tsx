import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Mail, MapPin, Phone, Send } from "lucide-react";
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
          contact_fax: (formData.get("contact_fax") as string) || undefined,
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
            <h2 className="text-2xl font-bold">Informasi Kontak</h2>
            <div className="mt-5 space-y-3 text-sm">
              {settings.contact_address && (
                <p className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-accent" />
                  {settings.contact_address}
                </p>
              )}
              {settings.contact_phone && (
                <a
                  href={`tel:${settings.contact_phone}`}
                  className="flex items-center gap-2.5 hover:text-accent"
                >
                  <Phone className="size-4 shrink-0 text-accent" />
                  {settings.contact_phone}
                </a>
              )}
              {settings.contact_email && (
                <a
                  href={`mailto:${settings.contact_email}`}
                  className="flex items-center gap-2.5 hover:text-accent"
                >
                  <Mail className="size-4 shrink-0 text-accent" />
                  {settings.contact_email}
                </a>
              )}
              {settings.office_hours && (
                <p className="text-muted-foreground">Jam layanan: {settings.office_hours}</p>
              )}
            </div>
          </div>

          <div className="lg:col-span-7">
            <Card className="border-border/60">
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
                    <Label htmlFor="contact_fax">Fax</Label>
                    <Input
                      id="contact_fax"
                      name="contact_fax"
                      tabIndex={-1}
                      autoComplete="new-password"
                    />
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
