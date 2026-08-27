import { createServerFn } from "@tanstack/react-start";
import { createPublicClient } from "./public-db";

export type ContentStatus = "draft" | "published" | "archived";

export type ServiceRow = {
  id: string;
  slug: string;
  title: string;
  short_description: string;
  description: string;
  capabilities: string[];
  image_url: string | null;
  sort_order: number;
};

export type ProjectRow = {
  id: string;
  slug: string;
  name: string;
  category: string;
  client: string | null;
  location: string | null;
  year: number | null;
  value: string | null;
  scope: string | null;
  description: string;
  image_url: string | null;
  gallery: string[];
  featured: boolean;
};

export type ArticleRow = {
  id: string;
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  content: string;
  image_url: string | null;
  author: string;
  published_at: string;
};

export type JobRow = {
  id: string;
  slug: string;
  title: string;
  department: string;
  location: string;
  employment_type: string;
  description: string;
  requirements: string;
  posted_at: string;
  closes_at: string | null;
  required_documents: string[];
  document_instructions: string | null;
};

export type TestimonialRow = {
  id: string;
  quote: string;
  name: string;
  role: string | null;
  company: string | null;
};

export type PartnerRow = { id: string; name: string; logo_url: string | null };

export type BannerRow = {
  id: string;
  title: string;
  subtitle: string | null;
  image_url: string;
  cta_label: string | null;
  cta_url: string | null;
};

export type MediaRow = {
  id: string;
  file_name: string;
  public_url: string;
  folder: string;
  mime_type: string | null;
  alt_text: string | null;
  created_at: string;
};

export type ValueItem = { title: string; desc: string };
export type TimelineItem = { year: string; text: string };
export type PersonItem = { name: string; role: string };
export type CertificationItem = { name: string; desc: string };
export type SustainabilityItem = {
  title: string;
  desc: string;
  items?: string[];
};

export type PublicSiteSettings = {
  company_name: string;
  company_tagline: string;
  company_description: string;
  company_vision: string;
  company_mission: string[];
  company_values: ValueItem[];
  company_history: TimelineItem[];
  company_leadership: PersonItem[];
  company_certifications: CertificationItem[];
  logo_url: string;
  about_image_url: string;
  favicon_url: string;
  contact_email: string;
  contact_phone: string;
  contact_address: string;
  contact_whatsapp: string;
  maps_embed_url: string;
  office_hours: string;
  social_facebook: string;
  social_instagram: string;
  social_linkedin: string;
  social_twitter: string;
  social_youtube: string;
  site_title: string;
  site_description: string;
  site_keywords: string;
  og_image: string;
  footer_copyright: string;
  hero_eyebrow: string;
  hero_title: string;
  hero_description: string;
  hero_primary_label: string;
  hero_primary_url: string;
  hero_secondary_label: string;
  hero_secondary_url: string;
  sustainability_pillars: SustainabilityItem[];
  csr_programs: ValueItem[];
};

export type StatItem = { value: string; label: string };
export type PageSeo = {
  title: string;
  description: string;
  keywords: string;
  og_image_url: string;
  no_index: boolean;
};

const DEFAULT_SETTINGS: PublicSiteSettings = {
  company_name: "PT Mahesa Pilar Utama",
  company_tagline: "Solusi Andal untuk Instalasi Jaringan Listrik",
  company_description:
    "PT Mahesa Pilar Utama berfokus pada pemasangan, perbaikan, dan pemeliharaan jaringan listrik untuk bangunan hunian, nonhunian, dan infrastruktur sipil.",
  company_vision: "",
  company_mission: [],
  company_values: [],
  company_history: [],
  company_leadership: [],
  company_certifications: [],
  logo_url: "",
  about_image_url: "",
  favicon_url: "",
  contact_email: "",
  contact_phone: "",
  contact_address: "",
  contact_whatsapp: "",
  maps_embed_url: "",
  office_hours: "",
  social_facebook: "",
  social_instagram: "",
  social_linkedin: "",
  social_twitter: "",
  social_youtube: "",
  site_title: "PT Mahesa Pilar Utama",
  site_description:
    "Layanan pemasangan, perbaikan, dan pemeliharaan jaringan listrik untuk bangunan hunian, nonhunian, dan infrastruktur sipil.",
  site_keywords: "",
  og_image: "",
  footer_copyright: "",
  hero_eyebrow: "Pemasangan Jaringan Listrik",
  hero_title: "Jaringan Listrik yang Aman, Andal, dan Tepat Guna.",
  hero_description:
    "Layanan pemasangan, perbaikan, dan pemeliharaan jaringan listrik untuk bangunan hunian, nonhunian, dan infrastruktur sipil.",
  hero_primary_label: "Lihat Layanan",
  hero_primary_url: "/services",
  hero_secondary_label: "Hubungi Kami",
  hero_secondary_url: "/contact",
  sustainability_pillars: [],
  csr_programs: [],
};

function decodeJsonValue(value: unknown): unknown {
  let decoded = value;
  for (let i = 0; i < 2 && typeof decoded === "string"; i += 1) {
    const trimmed = decoded.trim();
    if (!trimmed) return "";
    if (!/^[[{"]/.test(trimmed)) return decoded;
    try {
      decoded = JSON.parse(trimmed);
    } catch {
      return decoded;
    }
  }
  return decoded;
}

function asString(value: unknown): string {
  const decoded = decodeJsonValue(value);
  return typeof decoded === "string" ? decoded.trim() : "";
}

function asArray<T>(value: unknown): T[] {
  const decoded = decodeJsonValue(value);
  return Array.isArray(decoded) ? (decoded as T[]) : [];
}

function currentOrLegacy(raw: Record<string, unknown>, key: string, legacyValue: unknown): string {
  return Object.prototype.hasOwnProperty.call(raw, key)
    ? asString(raw[key])
    : asString(legacyValue);
}

function normalizeSettings(rows: Array<{ key: string; value: unknown }>): {
  settings: PublicSiteSettings;
  stats: StatItem[];
} {
  const raw = Object.fromEntries(rows.map((row) => [row.key, decodeJsonValue(row.value)]));
  const legacyCompany =
    raw["company"] && typeof raw["company"] === "object"
      ? (raw["company"] as Record<string, unknown>)
      : {};

  const settings: PublicSiteSettings = {
    ...DEFAULT_SETTINGS,
    company_name:
      asString(raw["company_name"]) ||
      asString(legacyCompany["name"]) ||
      DEFAULT_SETTINGS.company_name,
    company_tagline:
      asString(raw["company_tagline"]) ||
      asString(legacyCompany["tagline"]) ||
      DEFAULT_SETTINGS.company_tagline,
    company_description:
      asString(raw["company_description"]) || DEFAULT_SETTINGS.company_description,
    company_vision: asString(raw["company_vision"]),
    company_mission: asArray<string>(raw["company_mission"]),
    company_values: asArray<ValueItem>(raw["company_values"]),
    company_history: asArray<TimelineItem>(raw["company_history"]),
    company_leadership: asArray<PersonItem>(raw["company_leadership"]),
    company_certifications: asArray<CertificationItem>(raw["company_certifications"]),
    logo_url: asString(raw["logo_url"]),
    about_image_url: asString(raw["about_image_url"]),
    favicon_url: asString(raw["favicon_url"]),
    contact_email: currentOrLegacy(raw, "contact_email", legacyCompany["email"]),
    contact_phone: currentOrLegacy(raw, "contact_phone", legacyCompany["phone"]),
    contact_address: currentOrLegacy(raw, "contact_address", legacyCompany["address"]),
    contact_whatsapp: asString(raw["contact_whatsapp"]),
    maps_embed_url: asString(raw["maps_embed_url"]),
    office_hours: asString(raw["office_hours"]),
    social_facebook: asString(raw["social_facebook"]),
    social_instagram: currentOrLegacy(raw, "social_instagram", legacyCompany["instagram"]),
    social_linkedin: currentOrLegacy(raw, "social_linkedin", legacyCompany["linkedin"]),
    social_twitter: asString(raw["social_twitter"]),
    social_youtube: currentOrLegacy(raw, "social_youtube", legacyCompany["youtube"]),
    site_title: asString(raw["site_title"]) || DEFAULT_SETTINGS.site_title,
    site_description: asString(raw["site_description"]) || DEFAULT_SETTINGS.site_description,
    site_keywords: asString(raw["site_keywords"]),
    og_image: asString(raw["og_image"]) || asString(raw["og_image_url"]),
    footer_copyright: asString(raw["footer_copyright"]),
    hero_eyebrow: asString(raw["hero_eyebrow"]) || DEFAULT_SETTINGS.hero_eyebrow,
    hero_title: asString(raw["hero_title"]) || DEFAULT_SETTINGS.hero_title,
    hero_description: asString(raw["hero_description"]) || DEFAULT_SETTINGS.hero_description,
    hero_primary_label: asString(raw["hero_primary_label"]) || DEFAULT_SETTINGS.hero_primary_label,
    hero_primary_url: asString(raw["hero_primary_url"]) || DEFAULT_SETTINGS.hero_primary_url,
    hero_secondary_label:
      asString(raw["hero_secondary_label"]) || DEFAULT_SETTINGS.hero_secondary_label,
    hero_secondary_url: asString(raw["hero_secondary_url"]) || DEFAULT_SETTINGS.hero_secondary_url,
    sustainability_pillars: asArray<SustainabilityItem>(raw["sustainability_pillars"]),
    csr_programs: asArray<ValueItem>(raw["csr_programs"]),
  };

  const statsValue = decodeJsonValue(raw["stats"]);
  const stats = Array.isArray(statsValue)
    ? (statsValue as StatItem[])
    : statsValue && typeof statsValue === "object"
      ? asArray<StatItem>((statsValue as { items?: unknown }).items)
      : [];
  const hasLegacyStats =
    stats.some((item) => asString(item?.value) === "16+") &&
    stats.some((item) => asString(item?.value) === "240+");

  return {
    settings,
    stats: hasLegacyStats
      ? []
      : stats.filter((item) => item && asString(item.value) && asString(item.label)),
  };
}

export const listServices = createServerFn({ method: "GET" }).handler(async () => {
  const db = createPublicClient();
  const { data } = await db
    .from("services")
    .select("id,slug,title,short_description,description,capabilities,image_url,sort_order")
    .eq("status", "published")
    .order("sort_order");
  return (data ?? []) as ServiceRow[];
});

export const getServiceBySlug = createServerFn({ method: "GET" })
  .validator((d: { slug: string }) => d)
  .handler(async ({ data }) => {
    const db = createPublicClient();
    const { data: row } = await db
      .from("services")
      .select("id,slug,title,short_description,description,capabilities,image_url,sort_order")
      .eq("slug", data.slug)
      .eq("status", "published")
      .maybeSingle();
    return (row ?? null) as ServiceRow | null;
  });

export const listProjects = createServerFn({ method: "GET" }).handler(async () => {
  const db = createPublicClient();
  const { data } = await db
    .from("projects")
    .select(
      "id,slug,name,category,client,location,year,value,scope,description,image_url,gallery,featured",
    )
    .eq("status", "published")
    .order("sort_order");
  return (data ?? []) as ProjectRow[];
});

export const getProjectBySlug = createServerFn({ method: "GET" })
  .validator((d: { slug: string }) => d)
  .handler(async ({ data }) => {
    const db = createPublicClient();
    const { data: row } = await db
      .from("projects")
      .select(
        "id,slug,name,category,client,location,year,value,scope,description,image_url,gallery,featured",
      )
      .eq("slug", data.slug)
      .eq("status", "published")
      .maybeSingle();
    return (row ?? null) as ProjectRow | null;
  });

export const listArticles = createServerFn({ method: "GET" }).handler(async () => {
  const db = createPublicClient();
  const { data } = await db
    .from("articles")
    .select("id,slug,title,category,excerpt,content,image_url,author,published_at")
    .eq("status", "published")
    .order("published_at", { ascending: false });
  return (data ?? []) as ArticleRow[];
});

export const getArticleBySlug = createServerFn({ method: "GET" })
  .validator((d: { slug: string }) => d)
  .handler(async ({ data }) => {
    const db = createPublicClient();
    const { data: row } = await db
      .from("articles")
      .select("id,slug,title,category,excerpt,content,image_url,author,published_at")
      .eq("slug", data.slug)
      .eq("status", "published")
      .maybeSingle();
    return (row ?? null) as ArticleRow | null;
  });

export const listJobs = createServerFn({ method: "GET" }).handler(async () => {
  const db = createPublicClient();
  const { data } = await db
    .from("jobs")
    .select(
      "id,slug,title,department,location,employment_type,description,requirements,posted_at,closes_at,required_documents,document_instructions",
    )
    .eq("status", "published")
    .order("posted_at", { ascending: false });
  return ((data ?? []) as JobRow[]).filter(
    (job) => !job.closes_at || new Date(job.closes_at).getTime() >= Date.now(),
  );
});

export const listTestimonials = createServerFn({ method: "GET" }).handler(async () => {
  const db = createPublicClient();
  const { data } = await db
    .from("testimonials")
    .select("id,quote,name,role,company")
    .eq("status", "published")
    .order("sort_order");
  return (data ?? []) as TestimonialRow[];
});

export const listPartners = createServerFn({ method: "GET" }).handler(async () => {
  const db = createPublicClient();
  const { data } = await db
    .from("partners")
    .select("id,name,logo_url")
    .eq("is_active", true)
    .order("sort_order");
  return (data ?? []) as PartnerRow[];
});

export const getSiteSettings = createServerFn({ method: "GET" }).handler(async () => {
  const db = createPublicClient();
  const { data } = await db.from("site_settings").select("key,value");
  return normalizeSettings((data ?? []) as Array<{ key: string; value: unknown }>);
});

export const getSiteShellData = createServerFn({ method: "GET" }).handler(async () => {
  const db = createPublicClient();
  const [services, settings] = await Promise.all([
    db
      .from("services")
      .select("id,slug,title,short_description,description,capabilities,image_url,sort_order")
      .eq("status", "published")
      .order("sort_order")
      .limit(8),
    db.from("site_settings").select("key,value"),
  ]);
  return {
    services: (services.data ?? []) as ServiceRow[],
    ...normalizeSettings((settings.data ?? []) as Array<{ key: string; value: unknown }>),
  };
});

export const getPageSeo = createServerFn({ method: "GET" })
  .validator((d: { path: string }) => ({ path: d.path.slice(0, 500) }))
  .handler(async ({ data }) => {
    const db = createPublicClient();
    const { data: row } = await db
      .from("seo_meta")
      .select("title,description,keywords,og_image_url,no_index")
      .eq("path", data.path)
      .maybeSingle();
    return (row ?? null) as PageSeo | null;
  });

export const listPublicMedia = createServerFn({ method: "GET" }).handler(async () => {
  const db = createPublicClient();
  const { data } = await db
    .from("media")
    .select("id,file_name,public_url,folder,mime_type,alt_text,created_at")
    .in("folder", ["gallery", "publication", "video"])
    .order("created_at", { ascending: false });
  return (data ?? []) as MediaRow[];
});

export const getHomeData = createServerFn({ method: "GET" }).handler(async () => {
  const db = createPublicClient();
  const [services, projects, articles, testimonials, partners, banners, settings] =
    await Promise.all([
      db
        .from("services")
        .select("id,slug,title,short_description,description,capabilities,image_url,sort_order")
        .eq("status", "published")
        .order("sort_order"),
      db
        .from("projects")
        .select(
          "id,slug,name,category,client,location,year,value,scope,description,image_url,gallery,featured",
        )
        .eq("status", "published")
        .order("sort_order"),
      db
        .from("articles")
        .select("id,slug,title,category,excerpt,content,image_url,author,published_at")
        .eq("status", "published")
        .order("published_at", { ascending: false })
        .limit(3),
      db
        .from("testimonials")
        .select("id,quote,name,role,company")
        .eq("status", "published")
        .order("sort_order"),
      db.from("partners").select("id,name,logo_url").eq("is_active", true).order("sort_order"),
      db
        .from("banners")
        .select("id,title,subtitle,image_url,cta_label,cta_url")
        .eq("is_active", true)
        .order("sort_order")
        .limit(1),
      db.from("site_settings").select("key,value"),
    ]);

  const normalized = normalizeSettings(
    (settings.data ?? []) as Array<{ key: string; value: unknown }>,
  );
  return {
    services: (services.data ?? []) as ServiceRow[],
    projects: (projects.data ?? []) as ProjectRow[],
    articles: (articles.data ?? []) as ArticleRow[],
    testimonials: (testimonials.data ?? []) as TestimonialRow[],
    partners: (partners.data ?? []) as PartnerRow[],
    banner: ((banners.data ?? [])[0] ?? null) as BannerRow | null,
    ...normalized,
  };
});

export const submitContactMessage = createServerFn({ method: "POST" })
  .validator(
    (d: {
      name: string;
      email: string;
      phone?: string;
      company?: string;
      subject?: string;
      message: string;
      contact_fax?: string;
      website?: string;
    }) => {
      const clean = (v: string | undefined, max: number) => (v ?? "").trim().slice(0, max);
      const name = clean(d.name, 120);
      const email = clean(d.email, 200);
      const message = clean(d.message, 4000);
      if (!name || !email || !message) throw new Error("Nama, email, dan pesan wajib diisi.");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Format email tidak valid.");
      return {
        name,
        email,
        message,
        phone: clean(d.phone, 40),
        company: clean(d.company, 160),
        subject: clean(d.subject || "General Inquiry", 200),
        isSpam: Boolean(clean(d.contact_fax ?? d.website, 200)),
      };
    },
  )
  .handler(async ({ data }) => {
    if (data.isSpam) {
      return { ok: true, message: "Pesan Anda telah terkirim." };
    }
    const db = createPublicClient();
    const { isSpam: _isSpam, ...message } = data;
    const { error } = await db.rpc("submit_contact_message", {
      p_name: message.name,
      p_email: message.email,
      p_phone: message.phone || null,
      p_company: message.company || null,
      p_subject: message.subject || "General Inquiry",
      p_message: message.message,
    });
    if (error) {
      console.error("Contact insert failed", {
        code: error.code,
        message: error.message,
        details: error.details,
      });
      throw new Error("Gagal mengirim pesan. Silakan coba lagi.");
    }
    // Note: Email notification will be triggered automatically via database trigger
    return { ok: true, message: "Pesan Anda telah terkirim. Kami akan menghubungi Anda segera." };
  });

export const submitJobApplication = createServerFn({ method: "POST" })
  .validator(
    (d: {
      job_id: string;
      full_name: string;
      email: string;
      phone?: string;
      linkedin_url?: string;
      years_experience?: number;
      cover_letter?: string;
      cv_url?: string;
      documents?: Record<string, string>;
    }) => {
      const clean = (v: string | undefined, max: number) => (v ?? "").trim().slice(0, max);
      const full_name = clean(d.full_name, 120);
      const email = clean(d.email, 200);
      if (!full_name || !email) throw new Error("Nama dan email wajib diisi.");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Format email tidak valid.");
      const documents = Object.fromEntries(
        Object.entries(d.documents ?? {})
          .map(([key, value]) => [clean(key, 80), clean(value, 500)])
          .filter(([key, value]) => key && value),
      );
      return {
        job_id: d.job_id,
        full_name,
        email,
        phone: clean(d.phone, 40),
        linkedin_url: clean(d.linkedin_url, 300),
        cover_letter: clean(d.cover_letter, 4000),
        cv_url: clean(d.cv_url, 500),
        documents,
        years_experience:
          typeof d.years_experience === "number" && d.years_experience >= 0
            ? Math.min(60, Math.floor(d.years_experience))
            : null,
      };
    },
  )
  .handler(async ({ data }) => {
    const db = createPublicClient();
    const { data: job } = await db
      .from("jobs")
      .select("id,status,closes_at,required_documents")
      .eq("id", data.job_id)
      .eq("status", "published")
      .maybeSingle();
    if (!job || (job.closes_at && new Date(job.closes_at).getTime() < Date.now())) {
      throw new Error("Lowongan ini sudah tidak tersedia.");
    }
    const requiredDocuments = Array.isArray(job.required_documents)
      ? (job.required_documents as string[])
      : [];
    const missingDocuments = requiredDocuments.filter((key) => !data.documents[key]);
    if (missingDocuments.length > 0) {
      throw new Error("Dokumen wajib belum lengkap.");
    }
    const payload = { ...data, cv_url: data.documents.cv || data.cv_url || null };
    const { error } = await db.from("applicants").insert(payload);
    if (error) throw new Error("Gagal mengirim lamaran. Silakan coba lagi.");
    // Note: Email notification will be triggered automatically via database trigger
    return {
      ok: true,
      message: "Lamaran Anda telah terkirim. Terima kasih atas minat Anda bergabung dengan kami.",
    };
  });
