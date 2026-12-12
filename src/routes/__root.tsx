import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import { Toaster } from "@/components/ui/sonner";
import { getPageSeo, getSiteShellData, type PublicSiteSettings } from "@/lib/content.functions";
import { safePublicUrl } from "@/lib/safe-url";

import appCss from "../styles.css?url";

function organizationSchema(settings: PublicSiteSettings) {
  const schema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: settings.company_name,
    url: "https://mputama.com",
    description: settings.company_description,
  };
  const logo = safePublicUrl(settings.logo_url, false);
  if (logo) schema.logo = logo;
  if (settings.contact_address) {
    schema.address = {
      "@type": "PostalAddress",
      streetAddress: settings.contact_address,
      addressCountry: "ID",
    };
  }
  if (settings.contact_phone || settings.contact_email) {
    schema.contactPoint = {
      "@type": "ContactPoint",
      contactType: "customer service",
      ...(settings.contact_phone ? { telephone: settings.contact_phone } : {}),
      ...(settings.contact_email ? { email: settings.contact_email } : {}),
    };
  }
  const sameAs = [
    settings.social_facebook,
    settings.social_instagram,
    settings.social_linkedin,
    settings.social_twitter,
    settings.social_youtube,
  ]
    .map((url) => safePublicUrl(url, false))
    .filter(Boolean);
  if (sameAs.length > 0) schema.sameAs = sameAs;
  return JSON.stringify(schema);
}

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Halaman tidak ditemukan</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Halaman yang Anda cari tidak tersedia atau sudah dipindahkan.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: unknown; reset: () => void }) {
  const router = useRouter();

  useEffect(() => {
    // Log error to console for debugging
    console.error("[MPU Tama Error]", error);

    // You can send this to your error monitoring service here
    // Example: Sentry.captureException(error);
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          Halaman gagal dimuat
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Terjadi kendala saat memuat halaman. Silakan coba lagi atau kembali ke beranda.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Coba Lagi
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Kembali ke Beranda
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  loader: async ({ location }) => {
    const [shell, pageSeo] = await Promise.all([
      getSiteShellData(),
      getPageSeo({ data: { path: location.pathname } }),
    ]);
    return { ...shell, pageSeo, pathname: location.pathname };
  },
  head: ({ loaderData }) => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      {
        title:
          loaderData?.pageSeo?.title || loaderData?.settings.site_title || "PT Mahesa Pilar Utama",
      },
      {
        name: "description",
        content:
          loaderData?.pageSeo?.description ||
          loaderData?.settings.site_description ||
          "Layanan engineering, instalasi listrik, infrastruktur tenaga, pengadaan, dan manajemen proyek.",
      },
      ...(loaderData?.pageSeo?.keywords || loaderData?.settings.site_keywords
        ? [
            {
              name: "keywords",
              content: loaderData?.pageSeo?.keywords || loaderData?.settings.site_keywords,
            },
          ]
        : []),
      ...(loaderData?.pageSeo?.no_index ? [{ name: "robots", content: "noindex, nofollow" }] : []),
      { name: "author", content: "PT Mahesa Pilar Utama" },
      {
        property: "og:title",
        content:
          loaderData?.pageSeo?.title || loaderData?.settings.site_title || "PT Mahesa Pilar Utama",
      },
      {
        property: "og:description",
        content:
          loaderData?.pageSeo?.description ||
          loaderData?.settings.site_description ||
          "Layanan engineering, instalasi listrik, infrastruktur tenaga, pengadaan, dan manajemen proyek.",
      },
      { property: "og:type", content: "website" },
      ...(safePublicUrl(loaderData?.pageSeo?.og_image_url || loaderData?.settings.og_image, false)
        ? [
            {
              property: "og:image",
              content: safePublicUrl(
                loaderData?.pageSeo?.og_image_url || loaderData?.settings.og_image,
                false,
              ),
            },
            {
              name: "twitter:image",
              content: safePublicUrl(
                loaderData?.pageSeo?.og_image_url || loaderData?.settings.og_image,
                false,
              ),
            },
          ]
        : []),
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      ...(safePublicUrl(loaderData?.settings.favicon_url, false)
        ? [{ rel: "icon", href: safePublicUrl(loaderData?.settings.favicon_url, false) }]
        : []),
      ...(loaderData?.pathname
        ? [{ rel: "canonical", href: `https://mputama.com${loaderData.pathname}` }]
        : []),
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap",
      },
    ],
    scripts: loaderData?.settings
      ? [
          {
            type: "application/ld+json",
            children: organizationSchema(loaderData.settings),
          },
        ]
      : [],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="id">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <Outlet />
      <Toaster richColors position="top-right" />
    </QueryClientProvider>
  );
}
