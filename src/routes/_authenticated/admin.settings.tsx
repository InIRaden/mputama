import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { PageTitle } from "@/components/admin/AdminShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { Loader2, Save, Building2, Phone, Mail, MapPin, Globe, Upload } from "lucide-react";
import { uploadMedia, logActivity } from "@/lib/admin-api";

export const Route = createFileRoute("/_authenticated/admin/settings")({
  component: SettingsPage,
});

interface Settings {
  // Company Info
  company_name?: string;
  company_tagline?: string;
  company_description?: string;
  logo_url?: string;

  // Contact
  contact_email?: string;
  contact_phone?: string;
  contact_address?: string;
  contact_whatsapp?: string;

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
        settingsMap[item.key as keyof Settings] =
          typeof item.value === "string" ? item.value : JSON.stringify(item.value);
      });

      return settingsMap;
    },
  });

  const [formData, setFormData] = useState<Settings>({});

  // Update form when settings load
  useState(() => {
    if (settings) {
      setFormData(settings);
    }
  });

  const saveMutation = useMutation({
    mutationFn: async (data: Settings) => {
      const entries = Object.entries(data).filter(([_, value]) => value !== undefined);

      for (const [key, value] of entries) {
        await supabase.from("site_settings").upsert({
          key,
          value: typeof value === "string" ? JSON.stringify(value) : value,
        });
      }

      await logActivity("update", "site_settings", "global", "Updated site settings");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "site-settings"] });
      queryClient.invalidateQueries({ queryKey: ["site-settings-header"] });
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
          <TabsList>
            <TabsTrigger value="company">
              <Building2 className="mr-2 size-4" />
              Perusahaan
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
