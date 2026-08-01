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
import { supabase } from "@/integrations/supabase/client";
import { COMPANY } from "@/lib/site-data";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Kontak — PT Mahesa Pilar Utama" },
      {
        name: "description",
        content: "Hubungi tim MPU untuk konsultasi proyek konstruksi, infrastruktur, dan EPC.",
      },
      { property: "og:title", content: "Kontak MPU" },
      {
        property: "og:description",
        content: "Mari diskusikan proyek Anda dengan tim engineering MPU.",
      },
    ],
  }),
  component: ContactPage,
});

const OFFICES = [
  {
    city: "Jakarta (HQ)",
    addr: "Menara Mahesa, Jl. Jend. Sudirman Kav. 52-53",
    phone: "+62 21 5790 1234",
  },
  {
    city: "Surabaya",
    addr: "Pakuwon Tower Lt. 18, Jl. Embong Malang 1-5",
    phone: "+62 31 5454 8800",
  },
  {
    city: "Balikpapan",
    addr: "Plaza Balikpapan Lt. 6, Jl. Jend. Sudirman 7",
    phone: "+62 542 7500 900",
  },
  { city: "Medan", addr: "Wisma BII Lt. 12, Jl. Diponegoro No. 18", phone: "+62 61 4577 1100" },
];

function ContactPage() {
  const [loading, setLoading] = useState(false);
  
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    
    try {
      const formElement = e.target as HTMLFormElement;
      const formData = new FormData(formElement);
      
      // Insert contact form data to database
      const { error } = await supabase.from("contacts").insert({
        name: formData.get("name") as string,
        email: formData.get("email") as string,
        phone: formData.get("phone") as string || null,
        company: formData.get("company") as string || null,
        subject: formData.get("subject") as string,
        message: formData.get("message") as string,
        status: "new",
      });
      
      if (error) {
        console.error("Contact form error:", error);
        throw new Error("Gagal mengirim pesan. Silakan coba lagi.");
      }
      
      // Reset form
      formElement.reset();
      
      // Show success messages
      toast.success("Pesan berhasil terkirim!", {
        description: "Tim kami akan menghubungi Anda dalam 1×24 jam.",
        duration: 5000,
      });
      
    } catch (error) {
      console.error("Submit error:", error);
      toast.error(
        error instanceof Error ? error.message : "Gagal mengirim pesan",
        { duration: 5000 }
      );
    } finally {
      setLoading(false);
    }
  }
  return (
    <SiteLayout>
      <PageHeader
        eyebrow="Kontak"
        title="Mari diskusikan proyek Anda."
        description="Tim engineering MPU siap membantu konsultasi proyek konstruksi, infrastruktur, dan EPC."
      />

      <section className="section-y">
        <div className="container-page grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="text-2xl font-bold">Kantor Pusat</h2>
            <div className="mt-5 space-y-3 text-sm">
              <p className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 size-4 shrink-0 text-accent" />
                {COMPANY.address}
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="size-4 shrink-0 text-accent" />
                {COMPANY.phone}
              </p>
              <p className="flex items-center gap-2.5">
                <Mail className="size-4 shrink-0 text-accent" />
                {COMPANY.email}
              </p>
            </div>

            <h3 className="mt-10 text-lg font-bold">Kantor Cabang</h3>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {OFFICES.map((o) => (
                <Card key={o.city} className="border-border/60">
                  <CardContent className="p-5">
                    <div className="text-sm font-bold">{o.city}</div>
                    <div className="mt-1 text-xs text-muted-foreground">{o.addr}</div>
                    <div className="mt-2 text-xs text-muted-foreground">{o.phone}</div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7">
            <Card className="border-border/60">
              <CardContent className="p-7 md:p-10">
                <h2 className="text-2xl font-bold">Kirim Pesan</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Isi formulir di bawah ini, tim kami akan merespons dalam 1×24 jam kerja.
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

      <section className="section-y bg-surface">
        <div className="container-page">
          <div className="aspect-[21/9] w-full overflow-hidden rounded-lg border border-border">
            <iframe
              title="Lokasi kantor pusat MPU"
              src="https://www.openstreetmap.org/export/embed.html?bbox=106.81%2C-6.23%2C106.84%2C-6.21&layer=mapnik"
              className="size-full"
              loading="lazy"
            />
          </div>
        </div>
      </section>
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
