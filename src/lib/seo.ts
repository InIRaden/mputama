import { createPublicClient } from "./public-db";

// =============================================
// SITEMAP GENERATION
// =============================================

interface SitemapUrl {
  loc: string;
  lastmod?: string;
  changefreq?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority?: number;
}

export async function generateSitemap(baseUrl: string): Promise<string> {
  const db = createPublicClient();

  // Fetch all published content
  const [services, projects, articles, jobs] = await Promise.all([
    db.from("services").select("slug, updated_at").eq("status", "published"),
    db.from("projects").select("slug, updated_at").eq("status", "published"),
    db.from("articles").select("slug, updated_at, published_at").eq("status", "published"),
    db.from("jobs").select("slug, updated_at, posted_at").eq("status", "published"),
  ]);

  const urls: SitemapUrl[] = [
    // Static pages
    {
      loc: `${baseUrl}/`,
      changefreq: "daily",
      priority: 1.0,
    },
    {
      loc: `${baseUrl}/about`,
      changefreq: "monthly",
      priority: 0.8,
    },
    {
      loc: `${baseUrl}/services`,
      changefreq: "weekly",
      priority: 0.9,
    },
    {
      loc: `${baseUrl}/projects`,
      changefreq: "weekly",
      priority: 0.9,
    },
    {
      loc: `${baseUrl}/news`,
      changefreq: "daily",
      priority: 0.8,
    },
    {
      loc: `${baseUrl}/careers`,
      changefreq: "daily",
      priority: 0.7,
    },
    {
      loc: `${baseUrl}/contact`,
      changefreq: "monthly",
      priority: 0.6,
    },
    {
      loc: `${baseUrl}/sustainability`,
      changefreq: "monthly",
      priority: 0.7,
    },
    {
      loc: `${baseUrl}/media`,
      changefreq: "weekly",
      priority: 0.6,
    },
  ];

  // Add service pages
  services.data?.forEach((service) => {
    urls.push({
      loc: `${baseUrl}/services/${service.slug}`,
      lastmod: service.updated_at,
      changefreq: "monthly",
      priority: 0.8,
    });
  });

  // Add project pages
  projects.data?.forEach((project) => {
    urls.push({
      loc: `${baseUrl}/projects/${project.slug}`,
      lastmod: project.updated_at,
      changefreq: "monthly",
      priority: 0.7,
    });
  });

  // Add article pages
  articles.data?.forEach((article) => {
    urls.push({
      loc: `${baseUrl}/news/${article.slug}`,
      lastmod: article.updated_at || article.published_at,
      changefreq: "weekly",
      priority: 0.6,
    });
  });

  // Add job pages
  jobs.data?.forEach((job) => {
    urls.push({
      loc: `${baseUrl}/careers/${job.slug}`,
      lastmod: job.updated_at || job.posted_at,
      changefreq: "weekly",
      priority: 0.5,
    });
  });

  // Generate XML
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (url) => `  <url>
    <loc>${escapeXml(url.loc)}</loc>${
      url.lastmod
        ? `\n    <lastmod>${new Date(url.lastmod).toISOString().split("T")[0]}</lastmod>`
        : ""
    }${url.changefreq ? `\n    <changefreq>${url.changefreq}</changefreq>` : ""}${
      url.priority ? `\n    <priority>${url.priority.toFixed(1)}</priority>` : ""
    }
  </url>`,
  )
  .join("\n")}
</urlset>`;

  return xml;
}

function escapeXml(unsafe: string): string {
  return unsafe.replace(/[<>&'"]/g, (c) => {
    switch (c) {
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case "&":
        return "&amp;";
      case "'":
        return "&apos;";
      case '"':
        return "&quot;";
      default:
        return c;
    }
  });
}

// =============================================
// ROBOTS.TXT GENERATION
// =============================================

export function generateRobotsTxt(baseUrl: string): string {
  return `# Robots.txt for PT Mahesa Pilar Utama
# Generated automatically

User-agent: *
Allow: /

# Disallow admin and authentication pages
Disallow: /admin
Disallow: /auth
Disallow: /_authenticated

# Allow all resources
Allow: /assets/
Allow: /images/
Allow: /styles/
Allow: /scripts/

# Sitemap
Sitemap: ${baseUrl}/sitemap.xml

# Crawl delay (optional, adjust as needed)
# Crawl-delay: 10

# Specific bot rules
User-agent: Googlebot
Allow: /

User-agent: Bingbot
Allow: /

User-agent: Slurp
Allow: /

# Block bad bots
User-agent: AhrefsBot
Disallow: /

User-agent: SemrushBot
Disallow: /

User-agent: DotBot
Disallow: /

User-agent: MJ12bot
Disallow: /
`;
}

// =============================================
// SEO META MANAGEMENT
// =============================================

export interface SeoMeta {
  title: string;
  description: string;
  keywords?: string;
  ogImage?: string;
  noIndex?: boolean;
}

export async function getSeoMeta(path: string): Promise<SeoMeta | null> {
  const db = createPublicClient();
  const { data } = await db
    .from("seo_meta")
    .select("title, description, keywords, og_image_url, no_index")
    .eq("path", path)
    .single();

  if (!data) return null;

  return {
    title: data.title,
    description: data.description,
    keywords: data.keywords ?? undefined,
    ogImage: data.og_image_url ?? undefined,
    noIndex: data.no_index,
  };
}

export async function upsertSeoMeta(path: string, meta: SeoMeta) {
  const db = createPublicClient();
  const { error } = await db.from("seo_meta").upsert({
    path,
    title: meta.title,
    description: meta.description,
    keywords: meta.keywords ?? null,
    og_image_url: meta.ogImage ?? null,
    no_index: meta.noIndex ?? false,
  });

  if (error) throw error;
}

// =============================================
// STRUCTURED DATA (JSON-LD)
// =============================================

export interface Organization {
  name: string;
  url: string;
  logo: string;
  description: string;
  address: {
    streetAddress: string;
    addressLocality: string;
    addressRegion: string;
    postalCode: string;
    addressCountry: string;
  };
  contactPoint: {
    telephone: string;
    contactType: string;
    email: string;
  };
  sameAs: string[];
}

export function generateOrganizationSchema(org: Organization): string {
  return JSON.stringify(
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: org.name,
      url: org.url,
      logo: org.logo,
      description: org.description,
      address: {
        "@type": "PostalAddress",
        streetAddress: org.address.streetAddress,
        addressLocality: org.address.addressLocality,
        addressRegion: org.address.addressRegion,
        postalCode: org.address.postalCode,
        addressCountry: org.address.addressCountry,
      },
      contactPoint: {
        "@type": "ContactPoint",
        telephone: org.contactPoint.telephone,
        contactType: org.contactPoint.contactType,
        email: org.contactPoint.email,
      },
      sameAs: org.sameAs,
    },
    null,
    2,
  );
}

export interface Article {
  headline: string;
  description: string;
  image: string;
  datePublished: string;
  dateModified: string;
  author: string;
  publisher: Organization;
}

export function generateArticleSchema(article: Article): string {
  return JSON.stringify(
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: article.headline,
      description: article.description,
      image: article.image,
      datePublished: article.datePublished,
      dateModified: article.dateModified,
      author: {
        "@type": "Person",
        name: article.author,
      },
      publisher: {
        "@type": "Organization",
        name: article.publisher.name,
        logo: {
          "@type": "ImageObject",
          url: article.publisher.logo,
        },
      },
    },
    null,
    2,
  );
}

export interface JobPosting {
  title: string;
  description: string;
  datePosted: string;
  validThrough?: string;
  employmentType: string;
  hiringOrganization: Organization;
  jobLocation: {
    city: string;
    state: string;
    country: string;
  };
}

export function generateJobPostingSchema(job: JobPosting): string {
  return JSON.stringify(
    {
      "@context": "https://schema.org",
      "@type": "JobPosting",
      title: job.title,
      description: job.description,
      datePosted: job.datePosted,
      validThrough: job.validThrough,
      employmentType: job.employmentType,
      hiringOrganization: {
        "@type": "Organization",
        name: job.hiringOrganization.name,
        sameAs: job.hiringOrganization.url,
        logo: job.hiringOrganization.logo,
      },
      jobLocation: {
        "@type": "Place",
        address: {
          "@type": "PostalAddress",
          addressLocality: job.jobLocation.city,
          addressRegion: job.jobLocation.state,
          addressCountry: job.jobLocation.country,
        },
      },
    },
    null,
    2,
  );
}
