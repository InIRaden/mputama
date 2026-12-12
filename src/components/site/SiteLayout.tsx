import type { CSSProperties, ReactNode } from "react";
import { getRouteApi } from "@tanstack/react-router";
import { Header } from "./Header";
import { Footer } from "./Footer";

const rootRoute = getRouteApi("__root__");

const SAFE_COLOR_RE = /^(#[0-9a-fA-F]{3,8}|(?:oklch|rgb|rgba|hsl|hsla)\([0-9a-zA-Z.,%\s/-]+\))$/;
const SAFE_RADIUS_RE = /^[0-9]+(?:\.[0-9]+)?(?:rem|px)$/;

function buildThemeStyle(theme?: {
  primary_color?: string;
  accent_color?: string;
  surface_color?: string;
  border_radius?: string;
}): CSSProperties | undefined {
  if (!theme) return undefined;
  const vars: Record<string, string> = {};
  if (theme.primary_color && SAFE_COLOR_RE.test(theme.primary_color.trim())) {
    vars["--primary"] = theme.primary_color.trim();
    vars["--brand-deep"] = theme.primary_color.trim();
  }
  if (theme.accent_color && SAFE_COLOR_RE.test(theme.accent_color.trim())) {
    vars["--accent"] = theme.accent_color.trim();
    vars["--brand-amber"] = theme.accent_color.trim();
    vars["--ring"] = theme.accent_color.trim();
  }
  if (theme.surface_color && SAFE_COLOR_RE.test(theme.surface_color.trim())) {
    vars["--surface"] = theme.surface_color.trim();
  }
  if (theme.border_radius && SAFE_RADIUS_RE.test(theme.border_radius.trim())) {
    vars["--radius"] = theme.border_radius.trim();
  }
  return Object.keys(vars).length > 0 ? (vars as CSSProperties) : undefined;
}

export function SiteLayout({ children }: { children: ReactNode }) {
  const { settings } = rootRoute.useLoaderData();
  const themeStyle = buildThemeStyle(settings.landing_theme);

  return (
    <div style={themeStyle} className="flex min-h-screen flex-col bg-background text-foreground">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description?: string;
}) {
  return (
    <section className="relative isolate overflow-hidden bg-brand-gradient text-primary-foreground">
      <div className="pointer-events-none absolute inset-0 bg-grid-subtle opacity-60" />
      <div className="pointer-events-none absolute -right-24 -top-24 size-96 rounded-full bg-accent/15 blur-3xl" />
      <div className="relative container-page py-14 md:py-20 lg:py-24">
        <span className="eyebrow text-accent">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-accent" />
          {eyebrow}
        </span>
        <h1 className="mt-4 max-w-4xl text-3xl font-bold leading-[1.12] tracking-tight md:text-5xl lg:text-[3.25rem]">
          {title}
        </h1>
        {description && (
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-primary-foreground/85 md:text-lg">
            {description}
          </p>
        )}
      </div>
    </section>
  );
}
