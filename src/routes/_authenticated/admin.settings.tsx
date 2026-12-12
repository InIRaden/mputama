import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Json } from "@/integrations/supabase/types";
import { PageTitle } from "@/components/admin/AdminShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import {
  Loader2,
  Save,
  Building2,
  Phone,
  Mail,
  MapPin,
  Globe,
  Upload,
  LayoutTemplate,
} from "lucide-react";
import { uploadMedia, logActivity } from "@/lib/admin-api";

export const Route = createFileRoute("/_authenticated/admin/settings")({
  component: SettingsPage,
});

interface Settings {
  // Company Info
  company_name?: string;
  company_tagline?: string;
  company_description?: string;
  company_vision?: string;
  company_mission?: string;
  company_values?: string;
  company_history?: string;
  company_leadership?: string;
  company_certifications?: string;
  logo_url?: string;
  about_image_url?: string;
  hero_eyebrow?: string;
  hero_title?: string;
  hero_description?: string;
  hero_primary_label?: string;
  hero_primary_url?: string;
  hero_secondary_label?: string;
  hero_secondary_url?: string;
  hero_image_url?: string;
  hero_video_url?: string;
  hero_alignment?: string;
  hero_height?: string;
  landing_intro_eyebrow?: string;
  landing_intro_title?: string;
  landing_intro_description?: string;
  landing_intro_cta_label?: string;
  landing_intro_cta_url?: string;
  landing_services_eyebrow?: string;
  landing_services_title?: string;
  landing_services_subtitle?: string;
  landing_projects_eyebrow?: string;
  landing_projects_title?: string;
  landing_news_eyebrow?: string;
  landing_news_title?: string;
  landing_partners_eyebrow?: string;
  landing_partners_title?: string;
  landing_testimonials_eyebrow?: string;
  landing_testimonials_title?: string;
  landing_cta_eyebrow?: string;
  landing_cta_title?: string;
  landing_cta_description?: string;
  landing_cta_button_label?: string;
  landing_cta_button_url?: string;
  landing_sections_order?: string;
  landing_sections_hidden?: string;
  landing_custom_sections?: string;
  landing_theme?: string;
  stats?: string;
  sustainability_pillars?: string;
  csr_programs?: string;

  // Contact
  contact_email?: string;
  contact_phone?: string;
  contact_address?: string;
  contact_whatsapp?: string;
  maps_embed_url?: string;
  office_hours?: string;

  // Social Media
  social_facebook?: string;
  social_instagram?: string;
  social_linkedin?: string;
  social_twitter?: string;
  social_youtube?: string;

  // SEO
  site_title?: string;
  site_description?: string;
  site_keywords?: string;
  og_image?: string;
  favicon_url?: string;
  footer_copyright?: string;
}

const JSON_FIELDS = new Set([
  "company_mission",
  "company_values",
  "company_history",
  "company_leadership",
  "company_certifications",
  "stats",
  "sustainability_pillars",
  "csr_programs",
  "landing_intro_highlights",
  "landing_sections_order",
  "landing_sections_hidden",
  "landing_custom_sections",
  "landing_theme",
]);

function decodeSetting(value: unknown): unknown {
  let decoded = value;
  for (let i = 0; i < 2 && typeof decoded === "string"; i += 1) {
    const trimmed = decoded.trim();
    if (!/^[[{"]/.test(trimmed)) break;
    try {
      decoded = JSON.parse(trimmed);
    } catch {
      break;
    }
  }
  return decoded;
}

function SettingsPage() {
  const queryClient = useQueryClient();
  const [uploading, setUploading] = useState(false);

  const { data: settings, isLoading } = useQuery({
    queryKey: ["admin", "site-settings"],
    queryFn: async () => {
      const { data, error } = await supabase.from("site_settings").select("key, value");

      if (error) throw error;

      const settingsMap: Settings = {};
      data?.forEach((item) => {
        const decoded = decodeSetting(item.value);
        settingsMap[item.key as keyof Settings] =
          typeof decoded === "string" ? decoded : JSON.stringify(decoded, null, 2);
      });

      return settingsMap;
    },
  });

  const [formData, setFormData] = useState<Settings>({});

  // Update form when settings load
  useEffect(() => {
    if (settings) {
      setFormData(settings);
    }
  }, [settings]);

  const saveMutation = useMutation({
    mutationFn: async (data: Settings) => {
      const entries = Object.entries(data).filter(([_, value]) => value !== undefined);

      for (const [key, value] of entries) {
        let storedValue: unknown = value;
        if (JSON_FIELDS.has(key)) {
          try {
            storedValue = JSON.parse(value || "[]");
          } catch {
            throw new Error(`Format JSON pada ${key} tidak valid.`);
          }
        }
        const { error } = await supabase.from("site_settings").upsert({
          key,
          value: storedValue as Json,
        });
        if (error) throw error;
      }

      await logActivity("update", "site_settings", "global", "Updated site settings");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "site-settings"] });
      queryClient.invalidateQueries({ queryKey: ["site-settings-header"] });
      queryClient.invalidateQueries({ queryKey: ["site-shell"] });
      toast.success("Pengaturan berhasil disimpan");
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Gagal menyimpan");
    },
  });

  const handleUploadLogo = async (file: File) => {
    setUploading(true);
    try {
      const media = await uploadMedia(file, "company");
      setFormData((prev) => ({ ...prev, logo_url: media.public_url }));
      toast.success("Logo berhasil diupload");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal upload logo");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveMutation.mutate(formData);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="size-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div>
      <PageTitle
        title="Pengaturan Website"
        description="Kelola informasi perusahaan, kontak, dan pengaturan global website"
      />

      <form onSubmit={handleSubmit}>
        <Tabs defaultValue="company" className="space-y-4">
          <TabsList className="flex h-auto flex-wrap justify-start gap-1">
            <TabsTrigger value="company">
              <Building2 className="mr-2 size-4" />
              Perusahaan
            </TabsTrigger>
            <TabsTrigger value="landing">
              <LayoutTemplate className="mr-2 size-4" />
              Landing Page
            </TabsTrigger>
            <TabsTrigger value="contact">
              <Phone className="mr-2 size-4" />
              Kontak
            </TabsTrigger>
            <TabsTrigger value="social">
              <Globe className="mr-2 size-4" />
              Sosial Media
            </TabsTrigger>
            <TabsTrigger value="seo">SEO</TabsTrigger>
          </TabsList>

          {/* Company Tab */}
          <TabsContent value="company">
            <Card>
              <CardHeader>
                <CardTitle>Informasi Perusahaan</CardTitle>
                <CardDescription>
                  Pengaturan nama, logo, dan deskripsi perusahaan yang tampil di website
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="company_name">Nama Perusahaan</Label>
                  <Input
                    id="company_name"
                    value={formData.company_name || ""}
                    onChange={(e) => setFormData({ ...formData, company_name: e.target.value })}
                    placeholder="PT Mahesa Pilar Utama"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="company_tagline">Tagline</Label>
                  <Input
                    id="company_tagline"
                    value={formData.company_tagline || ""}
                    onChange={(e) => setFormData({ ...formData, company_tagline: e.target.value })}
                    placeholder="Engineering · Construction · EPC"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="company_description">Deskripsi Perusahaan</Label>
                  <Textarea
                    id="company_description"
                    value={formData.company_description || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, company_description: e.target.value })
                    }
                    placeholder="Deskripsi singkat tentang perusahaan..."
                    rows={4}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="company_vision">Visi</Label>
                  <Textarea
                    id="company_vision"
                    value={formData.company_vision || ""}
                    onChange={(e) => setFormData({ ...formData, company_vision: e.target.value })}
                    rows={3}
                  />
                </div>

                <div className="grid gap-4 lg:grid-cols-2">
                  <JsonField
                    id="company_mission"
                    label="Misi (JSON array)"
                    value={formData.company_mission}
                    onChange={(value) => setFormData({ ...formData, company_mission: value })}
                    placeholder={'["Misi pertama", "Misi kedua"]'}
                  />
                  <JsonField
                    id="company_values"
                    label="Nilai perusahaan (JSON)"
                    value={formData.company_values}
                    onChange={(value) => setFormData({ ...formData, company_values: value })}
                    placeholder={'[{"title":"Integritas","desc":"Penjelasan"}]'}
                  />
                  <JsonField
                    id="company_history"
                    label="Sejarah (JSON)"
                    value={formData.company_history}
                    onChange={(value) => setFormData({ ...formData, company_history: value })}
                    placeholder={'[{"year":"2020","text":"Peristiwa"}]'}
                  />
                  <JsonField
                    id="company_leadership"
                    label="Pimpinan (JSON)"
                    value={formData.company_leadership}
                    onChange={(value) => setFormData({ ...formData, company_leadership: value })}
                    placeholder={'[{"name":"Nama","role":"Jabatan"}]'}
                  />
                  <JsonField
                    id="company_certifications"
                    label="Sertifikasi (JSON)"
                    value={formData.company_certifications}
                    onChange={(value) =>
                      setFormData({ ...formData, company_certifications: value })
                    }
                    placeholder={'[{"name":"Nama sertifikat","desc":"Keterangan"}]'}
                  />
                  <JsonField
                    id="stats"
                    label="Statistik beranda (JSON array)"
                    value={formData.stats}
                    onChange={(value) => setFormData({ ...formData, stats: value })}
                    placeholder={'[{"value":"10","label":"Proyek"}]'}
                  />
                </div>

                <div className="border-t pt-5">
                  <h3 className="font-semibold">Hero Beranda</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Dipakai ketika tidak ada banner aktif.
                  </p>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <TextSetting
                      id="hero_eyebrow"
                      label="Teks kecil"
                      value={formData.hero_eyebrow}
                      onChange={(value) => setFormData({ ...formData, hero_eyebrow: value })}
                    />
                    <TextSetting
                      id="hero_title"
                      label="Judul utama"
                      value={formData.hero_title}
                      onChange={(value) => setFormData({ ...formData, hero_title: value })}
                    />
                    <TextSetting
                      id="hero_primary_label"
                      label="Label tombol utama"
                      value={formData.hero_primary_label}
                      onChange={(value) => setFormData({ ...formData, hero_primary_label: value })}
                    />
                    <TextSetting
                      id="hero_primary_url"
                      label="URL tombol utama"
                      value={formData.hero_primary_url}
                      onChange={(value) => setFormData({ ...formData, hero_primary_url: value })}
                    />
                    <TextSetting
                      id="hero_secondary_label"
                      label="Label tombol kedua"
                      value={formData.hero_secondary_label}
                      onChange={(value) =>
                        setFormData({ ...formData, hero_secondary_label: value })
                      }
                    />
                    <TextSetting
                      id="hero_secondary_url"
                      label="URL tombol kedua"
                      value={formData.hero_secondary_url}
                      onChange={(value) => setFormData({ ...formData, hero_secondary_url: value })}
                    />
                  </div>
                  <div className="mt-4 space-y-2">
                    <Label htmlFor="hero_description">Deskripsi hero</Label>
                    <Textarea
                      id="hero_description"
                      value={formData.hero_description || ""}
                      onChange={(e) =>
                        setFormData({ ...formData, hero_description: e.target.value })
                      }
                      rows={3}
                    />
                  </div>
                </div>

                <div className="grid gap-4 border-t pt-5 lg:grid-cols-2">
                  <JsonField
                    id="sustainability_pillars"
                    label="Pilar keberlanjutan (JSON)"
                    value={formData.sustainability_pillars}
                    onChange={(value) =>
                      setFormData({ ...formData, sustainability_pillars: value })
                    }
                    placeholder={'[{"title":"Lingkungan","desc":"...","items":["..."]}]'}
                  />
                  <JsonField
                    id="csr_programs"
                    label="Program CSR (JSON)"
                    value={formData.csr_programs}
                    onChange={(value) => setFormData({ ...formData, csr_programs: value })}
                    placeholder={'[{"title":"Program","desc":"Penjelasan"}]'}
                  />
                </div>

                <div className="space-y-3">
                  <Label>Logo Perusahaan</Label>

                  {/* Preview Image */}
                  {formData.logo_url && (
                    <div className="relative inline-block">
                      <img
                        src={formData.logo_url}
                        alt="Logo Preview"
                        className="h-32 w-auto rounded-lg border-2 border-border object-contain bg-muted/30 p-4"
                      />
                      <Button
                        type="button"
                        variant="destructive"
                        size="icon"
                        className="absolute -right-2 -top-2 h-6 w-6 rounded-full"
                        onClick={() => setFormData({ ...formData, logo_url: "" })}
                        aria-label="Hapus logo"
                      >
                        ×
                      </Button>
                    </div>
                  )}

                  {/* Upload Button */}
                  <div className="flex items-center gap-3">
                    <Input
                      id="logo-upload"
                      type="file"
                      accept="image/png,image/jpeg,image/jpg,image/svg+xml,image/webp"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleUploadLogo(file);
                      }}
                      disabled={uploading}
                      className="hidden"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      disabled={uploading}
                      onClick={() => document.getElementById("logo-upload")?.click()}
                      className="w-full sm:w-auto"
                    >
                      {uploading ? (
                        <>
                          <Loader2 className="mr-2 size-4 animate-spin" />
                          Mengupload...
                        </>
                      ) : (
                        <>
                          <Upload className="mr-2 size-4" />
                          {formData.logo_url ? "Ganti Logo" : "Upload Logo"}
                        </>
                      )}
                    </Button>
                    {!formData.logo_url && (
                      <p className="text-xs text-muted-foreground">
                        PNG, JPG, SVG, atau WebP (maks 2MB)
                      </p>
                    )}
                  </div>
                </div>
                <TextSetting
                  id="about_image_url"
                  label="URL gambar profil perusahaan"
                  value={formData.about_image_url}
                  onChange={(value) => setFormData({ ...formData, about_image_url: value })}
                  type="url"
                />
              </CardContent>
            </Card>
          </TabsContent>

          {/* Landing Page Tab */}
          <TabsContent value="landing">
            <Card>
              <CardHeader>
                <CardTitle>Konten &amp; Struktur Landing Page</CardTitle>
                <CardDescription>
                  Semua teks, media hero, urutan seksi, seksi kustom, dan tema landing page. Anda
                  juga bisa mengubah seluruh bagian ini secara otomatis lewat AI Agent Studio.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid gap-4 sm:grid-cols-2">
                  <TextSetting
                    id="hero_image_url"
                    label="URL Gambar Hero"
                    value={formData.hero_image_url}
                    onChange={(value) => setFormData({ ...formData, hero_image_url: value })}
                  />
                  <TextSetting
                    id="hero_video_url"
                    label="URL Video Background Hero (MP4/WebM)"
                    value={formData.hero_video_url}
                    onChange={(value) => setFormData({ ...formData, hero_video_url: value })}
                  />
                  <TextSetting
                    id="landing_intro_eyebrow"
                    label="Eyebrow Seksi Tentang"
                    value={formData.landing_intro_eyebrow}
                    onChange={(value) => setFormData({ ...formData, landing_intro_eyebrow: value })}
                  />
                  <TextSetting
                    id="landing_intro_title"
                    label="Judul Seksi Tentang"
                    value={formData.landing_intro_title}
                    onChange={(value) => setFormData({ ...formData, landing_intro_title: value })}
                  />
                  <TextSetting
                    id="landing_services_eyebrow"
                    label="Eyebrow Seksi Layanan"
                    value={formData.landing_services_eyebrow}
                    onChange={(value) =>
                      setFormData({ ...formData, landing_services_eyebrow: value })
                    }
                  />
                  <TextSetting
                    id="landing_services_title"
                    label="Judul Seksi Layanan"
                    value={formData.landing_services_title}
                    onChange={(value) =>
                      setFormData({ ...formData, landing_services_title: value })
                    }
                  />
                  <TextSetting
                    id="landing_projects_title"
                    label="Judul Seksi Proyek"
                    value={formData.landing_projects_title}
                    onChange={(value) =>
                      setFormData({ ...formData, landing_projects_title: value })
                    }
                  />
                  <TextSetting
                    id="landing_news_title"
                    label="Judul Seksi Berita"
                    value={formData.landing_news_title}
                    onChange={(value) => setFormData({ ...formData, landing_news_title: value })}
                  />
                  <TextSetting
                    id="landing_cta_title"
                    label="Judul Seksi CTA Bawah"
                    value={formData.landing_cta_title}
                    onChange={(value) => setFormData({ ...formData, landing_cta_title: value })}
                  />
                  <TextSetting
                    id="landing_cta_button_label"
                    label="Label Tombol CTA Bawah"
                    value={formData.landing_cta_button_label}
                    onChange={(value) =>
                      setFormData({ ...formData, landing_cta_button_label: value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="landing_cta_description">Deskripsi Seksi CTA Bawah</Label>
                  <Textarea
                    id="landing_cta_description"
                    value={formData.landing_cta_description || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, landing_cta_description: e.target.value })
                    }
                    rows={3}
                  />
                </div>
                <div className="grid gap-4 border-t pt-5 lg:grid-cols-2">
                  <JsonField
                    id="landing_sections_order"
                    label="Urutan Seksi (JSON array)"
                    value={formData.landing_sections_order}
                    onChange={(value) =>
                      setFormData({ ...formData, landing_sections_order: value })
                    }
                    placeholder={
                      '["hero","intro","services","projects","news","partners","testimonials","cta"]'
                    }
                  />
                  <JsonField
                    id="landing_sections_hidden"
                    label="Seksi Disembunyikan (JSON array)"
                    value={formData.landing_sections_hidden}
                    onChange={(value) =>
                      setFormData({ ...formData, landing_sections_hidden: value })
                    }
                    placeholder={"[]"}
                  />
                  <JsonField
                    id="landing_custom_sections"
                    label="Seksi Kustom (JSON array)"
                    value={formData.landing_custom_sections}
                    onChange={(value) =>
                      setFormData({ ...formData, landing_custom_sections: value })
                    }
                    placeholder={'[{"id":"faq","type":"faq","title":"FAQ","items":[]}]'}
                  />
                  <JsonField
                    id="landing_theme"
                    label="Konfigurasi Tema (JSON object)"
                    value={formData.landing_theme}
                    onChange={(value) => setFormData({ ...formData, landing_theme: value })}
                    placeholder={'{"primary_color":"#0A2540","accent_color":"#F59E0B"}'}
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Contact Tab */}
          <TabsContent value="contact">
            <Card>
              <CardHeader>
                <CardTitle>Informasi Kontak</CardTitle>
                <CardDescription>
                  Informasi kontak yang tampil di header dan footer website
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="contact_email">
                      <Mail className="mr-2 inline-block size-4" />
                      Email
                    </Label>
                    <Input
                      id="contact_email"
                      type="email"
                      value={formData.contact_email || ""}
                      onChange={(e) => setFormData({ ...formData, contact_email: e.target.value })}
                      placeholder="info@mputama.com"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="contact_phone">
                      <Phone className="mr-2 inline-block size-4" />
                      Telepon
                    </Label>
                    <Input
                      id="contact_phone"
                      type="tel"
                      value={formData.contact_phone || ""}
                      onChange={(e) => setFormData({ ...formData, contact_phone: e.target.value })}
                      placeholder="+62 21 1234 5678"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="contact_address">
                    <MapPin className="mr-2 inline-block size-4" />
                    Alamat
                  </Label>
                  <Textarea
                    id="contact_address"
                    value={formData.contact_address || ""}
                    onChange={(e) => setFormData({ ...formData, contact_address: e.target.value })}
                    placeholder="Jakarta, Indonesia"
                    rows={2}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="contact_whatsapp">WhatsApp</Label>
                  <Input
                    id="contact_whatsapp"
                    type="tel"
                    value={formData.contact_whatsapp || ""}
                    onChange={(e) => setFormData({ ...formData, contact_whatsapp: e.target.value })}
                    placeholder="+62 812 3456 7890"
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <TextSetting
                    id="office_hours"
                    label="Jam layanan"
                    value={formData.office_hours}
                    onChange={(value) => setFormData({ ...formData, office_hours: value })}
                  />
                  <TextSetting
                    id="maps_embed_url"
                    label="URL embed peta"
                    value={formData.maps_embed_url}
                    onChange={(value) => setFormData({ ...formData, maps_embed_url: value })}
                    type="url"
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Social Media Tab */}
          <TabsContent value="social">
            <Card>
              <CardHeader>
                <CardTitle>Sosial Media</CardTitle>
                <CardDescription>Link ke akun sosial media perusahaan</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="social_facebook">Facebook URL</Label>
                  <Input
                    id="social_facebook"
                    type="url"
                    value={formData.social_facebook || ""}
                    onChange={(e) => setFormData({ ...formData, social_facebook: e.target.value })}
                    placeholder="https://facebook.com/mputama"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="social_instagram">Instagram URL</Label>
                  <Input
                    id="social_instagram"
                    type="url"
                    value={formData.social_instagram || ""}
                    onChange={(e) => setFormData({ ...formData, social_instagram: e.target.value })}
                    placeholder="https://instagram.com/mputama"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="social_linkedin">LinkedIn URL</Label>
                  <Input
                    id="social_linkedin"
                    type="url"
                    value={formData.social_linkedin || ""}
                    onChange={(e) => setFormData({ ...formData, social_linkedin: e.target.value })}
                    placeholder="https://linkedin.com/company/mputama"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="social_twitter">Twitter/X URL</Label>
                  <Input
                    id="social_twitter"
                    type="url"
                    value={formData.social_twitter || ""}
                    onChange={(e) => setFormData({ ...formData, social_twitter: e.target.value })}
                    placeholder="https://twitter.com/mputama"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="social_youtube">YouTube URL</Label>
                  <Input
                    id="social_youtube"
                    type="url"
                    value={formData.social_youtube || ""}
                    onChange={(e) => setFormData({ ...formData, social_youtube: e.target.value })}
                    placeholder="https://youtube.com/@mputama"
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* SEO Tab */}
          <TabsContent value="seo">
            <Card>
              <CardHeader>
                <CardTitle>SEO Settings</CardTitle>
                <CardDescription>Pengaturan SEO global untuk website</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="site_title">Site Title</Label>
                  <Input
                    id="site_title"
                    value={formData.site_title || ""}
                    onChange={(e) => setFormData({ ...formData, site_title: e.target.value })}
                    placeholder="PT Mahesa Pilar Utama"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="site_description">Site Description</Label>
                  <Textarea
                    id="site_description"
                    value={formData.site_description || ""}
                    onChange={(e) => setFormData({ ...formData, site_description: e.target.value })}
                    placeholder="Leading construction company in Indonesia..."
                    rows={3}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="site_keywords">Keywords (comma separated)</Label>
                  <Input
                    id="site_keywords"
                    value={formData.site_keywords || ""}
                    onChange={(e) => setFormData({ ...formData, site_keywords: e.target.value })}
                    placeholder="construction, engineering, EPC, Indonesia"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="og_image">Open Graph Image URL</Label>
                  <Input
                    id="og_image"
                    type="url"
                    value={formData.og_image || ""}
                    onChange={(e) => setFormData({ ...formData, og_image: e.target.value })}
                    placeholder="https://..."
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="favicon_url">Favicon URL</Label>
                  <Input
                    id="favicon_url"
                    type="url"
                    value={formData.favicon_url || ""}
                    onChange={(e) => setFormData({ ...formData, favicon_url: e.target.value })}
                    placeholder="https://..."
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="footer_copyright">Teks Hak Cipta Footer</Label>
                  <Input
                    id="footer_copyright"
                    value={formData.footer_copyright || ""}
                    onChange={(e) => setFormData({ ...formData, footer_copyright: e.target.value })}
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <div className="mt-6 flex justify-end">
          <Button type="submit" disabled={saveMutation.isPending} className="min-w-32">
            {saveMutation.isPending ? (
              <>
                <Loader2 className="mr-2 size-4 animate-spin" />
                Menyimpan...
              </>
            ) : (
              <>
                <Save className="mr-2 size-4" />
                Simpan Pengaturan
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}

function TextSetting({
  id,
  label,
  value,
  onChange,
  type = "text",
}: {
  id: string;
  label: string;
  value?: string;
  onChange: (value: string) => void;
  type?: string;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        type={type}
        value={value || ""}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}

function JsonField({
  id,
  label,
  value,
  onChange,
  placeholder,
}: {
  id: string;
  label: string;
  value?: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Textarea
        id={id}
        value={value || ""}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        rows={6}
        spellCheck={false}
        className="font-mono text-xs"
      />
    </div>
  );
}
