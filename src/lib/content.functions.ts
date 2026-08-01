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
};

export type TestimonialRow = {
  id: string;
  quote: string;
  name: string;
  role: string | null;
  company: string | null;
};

export type PartnerRow = { id: string; name: string; logo_url: string | null };

export type CompanySettings = {
  name: string;
  short: string;
  tagline: string;
  email: string;
  phone: string;
  address: string;
  linkedin: string;
  instagram: string;
  youtube: string;
};

export type StatItem = { value: string; label: string };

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
  .inputValidator((d: { slug: string }) => d)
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
  .inputValidator((d: { slug: string }) => d)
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
  .inputValidator((d: { slug: string }) => d)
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
      "id,slug,title,department,location,employment_type,description,requirements,posted_at,closes_at",
    )
    .eq("status", "published")
    .order("posted_at", { ascending: false });
  return (data ?? []) as JobRow[];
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
  const map = Object.fromEntries((data ?? []).map((r) => [r.key, r.value]));
  return {
    company: (map["company"] ?? {}) as Partial<CompanySettings>,
    stats: ((map["stats"] as { items?: StatItem[] } | undefined)?.items ?? []) as StatItem[],
  };
});

export const getHomeData = createServerFn({ method: "GET" }).handler(async () => {
  const db = createPublicClient();
  const [services, projects, articles, testimonials, partners, settings] = await Promise.all([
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
    db.from("site_settings").select("key,value"),
  ]);

  const map = Object.fromEntries((settings.data ?? []).map((r) => [r.key, r.value]));
  return {
    services: (services.data ?? []) as ServiceRow[],
    projects: (projects.data ?? []) as ProjectRow[],
    articles: (articles.data ?? []) as ArticleRow[],
    testimonials: (testimonials.data ?? []) as TestimonialRow[],
    partners: (partners.data ?? []) as PartnerRow[],
    company: (map["company"] ?? {}) as Partial<CompanySettings>,
    stats: ((map["stats"] as { items?: StatItem[] } | undefined)?.items ?? []) as StatItem[],
  };
});

export const submitContactMessage = createServerFn({ method: "POST" })
  .inputValidator(
    (d: {
      name: string;
      email: string;
      phone?: string;
      company?: string;
      subject?: string;
      message: string;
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
      };
    },
  )
  .handler(async ({ data }) => {
    const db = createPublicClient();
    const { error } = await db.from("contacts").insert(data);
    if (error) throw new Error("Gagal mengirim pesan. Silakan coba lagi.");
    // Note: Email notification will be triggered automatically via database trigger
    return { ok: true, message: "Pesan Anda telah terkirim. Kami akan menghubungi Anda segera." };
  });

export const submitJobApplication = createServerFn({ method: "POST" })
  .inputValidator(
    (d: {
      job_id: string;
      full_name: string;
      email: string;
      phone?: string;
      linkedin_url?: string;
      years_experience?: number;
      cover_letter?: string;
      cv_url?: string;
    }) => {
      const clean = (v: string | undefined, max: number) => (v ?? "").trim().slice(0, max);
      const full_name = clean(d.full_name, 120);
      const email = clean(d.email, 200);
      if (!full_name || !email) throw new Error("Nama dan email wajib diisi.");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Format email tidak valid.");
      return {
        job_id: d.job_id,
        full_name,
        email,
        phone: clean(d.phone, 40),
        linkedin_url: clean(d.linkedin_url, 300),
        cover_letter: clean(d.cover_letter, 4000),
        cv_url: clean(d.cv_url, 500),
        years_experience:
          typeof d.years_experience === "number" && d.years_experience >= 0
            ? Math.min(60, Math.floor(d.years_experience))
            : null,
      };
    },
  )
  .handler(async ({ data }) => {
    const db = createPublicClient();
    const { error } = await db.from("applicants").insert(data);
    if (error) throw new Error("Gagal mengirim lamaran. Silakan coba lagi.");
    // Note: Email notification will be triggered automatically via database trigger
    return {
      ok: true,
      message: "Lamaran Anda telah terkirim. Terima kasih atas minat Anda bergabung dengan kami.",
    };
  });
