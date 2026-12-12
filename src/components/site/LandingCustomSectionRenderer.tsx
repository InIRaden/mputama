import { Link } from "@tanstack/react-router";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { ContentImage } from "@/components/site/ContentImage";
import { RichContent } from "@/components/site/RichContent";
import type { LandingCustomSection } from "@/lib/content.functions";
import { safePublicUrl } from "@/lib/safe-url";

function ActionLink({
  href,
  label,
  className,
  variant = "default",
}: {
  href?: string;
  label?: string;
  className?: string;
  variant?: "default" | "outline" | "secondary";
}) {
  if (!label) return null;
  const safeHref = safePublicUrl(href) || "/contact";
  const isInternal = safeHref.startsWith("/");

  return (
    <Button asChild size="lg" variant={variant} className={className}>
      {isInternal ? (
        <Link to={safeHref}>
          {label} <ArrowRight className="ml-1.5 size-4" />
        </Link>
      ) : (
        <a href={safeHref} target="_blank" rel="noreferrer">
          {label} <ArrowRight className="ml-1.5 size-4" />
        </a>
      )}
    </Button>
  );
}

export function LandingCustomSectionRenderer({ section }: { section: LandingCustomSection }) {
  const isDark = section.theme === "dark";
  const bgClass = isDark
    ? "bg-brand-gradient text-primary-foreground"
    : section.theme === "surface"
      ? "bg-surface text-foreground"
      : "bg-background text-foreground";
  const mutedClass = isDark ? "text-primary-foreground/80" : "text-muted-foreground";
  const safeImage = safePublicUrl(section.image_url);
  const safeVideo = safePublicUrl(section.video_url);
  const items = Array.isArray(section.items) ? section.items : [];

  if (section.type === "banner") {
    return (
      <section className={`section-y ${bgClass}`}>
        <div className="container-page">
          <div className="relative isolate overflow-hidden rounded-2xl border border-border/60 bg-primary p-8 text-primary-foreground shadow-[var(--shadow-elegant)] md:p-14">
            {safeImage && (
              <>
                <ContentImage
                  src={safeImage}
                  alt={section.title}
                  className="absolute inset-0 size-full object-cover opacity-30"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-primary via-primary/85 to-primary/50" />
              </>
            )}
            <div className="pointer-events-none absolute inset-0 bg-grid-subtle opacity-30" />
            <div className="relative max-w-2xl">
              {section.eyebrow && <span className="eyebrow">{section.eyebrow}</span>}
              <h2 className="mt-3 text-3xl font-bold leading-tight md:text-4xl">{section.title}</h2>
              {section.subtitle && (
                <p className="mt-4 text-base leading-relaxed text-primary-foreground/85 md:text-lg">
                  {section.subtitle}
                </p>
              )}
              {section.body && (
                <RichContent
                  value={section.body}
                  className="mt-4 text-sm leading-relaxed text-primary-foreground/80"
                />
              )}
              {section.cta_label && (
                <div className="mt-7">
                  <ActionLink
                    href={section.cta_url}
                    label={section.cta_label}
                    className="bg-accent text-accent-foreground hover:bg-accent/90"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (section.type === "split") {
    return (
      <section className={`section-y ${bgClass}`}>
        <div className="container-page grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-6">
            {section.eyebrow && <span className="eyebrow">{section.eyebrow}</span>}
            <h2 className="mt-3 text-3xl font-bold leading-tight md:text-4xl">{section.title}</h2>
            {section.subtitle && (
              <p className={`mt-4 text-base leading-relaxed md:text-lg ${mutedClass}`}>
                {section.subtitle}
              </p>
            )}
            {section.body && (
              <RichContent
                value={section.body}
                className={`mt-4 text-sm leading-relaxed ${mutedClass}`}
              />
            )}
            {items.length > 0 && (
              <ul className="mt-6 space-y-3">
                {items.map((item, idx) => (
                  <li key={`${item.title}-${idx}`} className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-accent" />
                    <div>
                      <div className="font-semibold">{item.title}</div>
                      {item.description && (
                        <p className={`mt-0.5 text-sm ${mutedClass}`}>{item.description}</p>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
            {section.cta_label && (
              <div className="mt-7">
                <ActionLink
                  href={section.cta_url}
                  label={section.cta_label}
                  className="bg-accent text-accent-foreground hover:bg-accent/90"
                />
              </div>
            )}
          </div>
          <div className="lg:col-span-6">
            {safeVideo ? (
              <div className="overflow-hidden rounded-2xl border border-border/60 bg-black shadow-[var(--shadow-card)]">
                <video
                  src={safeVideo}
                  poster={safeImage || undefined}
                  controls
                  playsInline
                  className="aspect-video w-full object-cover"
                />
              </div>
            ) : (
              <div className="overflow-hidden rounded-2xl border border-border/60 shadow-[var(--shadow-card)]">
                <ContentImage
                  src={safeImage}
                  alt={section.title}
                  className="aspect-[16/10] w-full object-cover"
                />
              </div>
            )}
          </div>
        </div>
      </section>
    );
  }

  if (section.type === "video") {
    return (
      <section className={`section-y ${bgClass}`}>
        <div className="container-page">
          <div className="mx-auto max-w-3xl text-center">
            {section.eyebrow && <span className="eyebrow">{section.eyebrow}</span>}
            <h2 className="mt-3 text-3xl font-bold leading-tight md:text-4xl">{section.title}</h2>
            {section.subtitle && (
              <p className={`mt-3 text-base leading-relaxed md:text-lg ${mutedClass}`}>
                {section.subtitle}
              </p>
            )}
          </div>
          {safeVideo && (
            <div className="mx-auto mt-10 max-w-4xl overflow-hidden rounded-2xl border border-border/60 bg-black shadow-[var(--shadow-elegant)]">
              <video
                src={safeVideo}
                poster={safeImage || undefined}
                controls
                playsInline
                className="aspect-video w-full object-cover"
              />
            </div>
          )}
          {section.cta_label && (
            <div className="mt-8 text-center">
              <ActionLink
                href={section.cta_url}
                label={section.cta_label}
                className="bg-accent text-accent-foreground hover:bg-accent/90"
              />
            </div>
          )}
        </div>
      </section>
    );
  }

  if (section.type === "faq") {
    return (
      <section className={`section-y ${bgClass}`}>
        <div className="container-page max-w-4xl">
          <div className="text-center">
            {section.eyebrow && <span className="eyebrow">{section.eyebrow}</span>}
            <h2 className="mt-3 text-3xl font-bold leading-tight md:text-4xl">{section.title}</h2>
            {section.subtitle && (
              <p className={`mt-3 text-base leading-relaxed ${mutedClass}`}>{section.subtitle}</p>
            )}
          </div>
          {items.length > 0 && (
            <Accordion type="single" collapsible className="mt-10 space-y-3">
              {items.map((item, idx) => (
                <AccordionItem
                  key={`${item.title}-${idx}`}
                  value={`item-${idx}`}
                  className={`rounded-xl border px-5 ${
                    isDark ? "border-white/15 bg-white/5" : "border-border/70 bg-card"
                  }`}
                >
                  <AccordionTrigger className="py-4 text-left text-base font-semibold hover:no-underline">
                    {item.title}
                  </AccordionTrigger>
                  <AccordionContent className={`pb-4 text-sm leading-relaxed ${mutedClass}`}>
                    {item.description}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          )}
        </div>
      </section>
    );
  }

  if (section.type === "stats") {
    const colClass =
      items.length === 2
        ? "sm:grid-cols-2"
        : items.length === 3
          ? "sm:grid-cols-3"
          : "sm:grid-cols-2 lg:grid-cols-4";
    return (
      <section className={`section-y ${bgClass}`}>
        <div className="container-page">
          <div className="max-w-2xl">
            {section.eyebrow && <span className="eyebrow">{section.eyebrow}</span>}
            <h2 className="mt-3 text-3xl font-bold leading-tight md:text-4xl">{section.title}</h2>
            {section.subtitle && <p className={`mt-3 ${mutedClass}`}>{section.subtitle}</p>}
          </div>
          {items.length > 0 && (
            <div className={`mt-10 grid gap-5 ${colClass}`}>
              {items.map((item, idx) => (
                <div
                  key={`${item.title}-${idx}`}
                  className={`rounded-xl border p-6 ${
                    isDark ? "border-white/15 bg-white/5" : "border-border/70 bg-card shadow-xs"
                  }`}
                >
                  <div className="text-3xl font-bold text-accent md:text-4xl">
                    {item.value || item.badge || `${idx + 1}`}
                  </div>
                  <div className="mt-2 font-semibold">{item.title}</div>
                  {item.description && (
                    <p className={`mt-1 text-sm ${mutedClass}`}>{item.description}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    );
  }

  if (section.type === "gallery") {
    return (
      <section className={`section-y ${bgClass}`}>
        <div className="container-page">
          <div className="max-w-2xl">
            {section.eyebrow && <span className="eyebrow">{section.eyebrow}</span>}
            <h2 className="mt-3 text-3xl font-bold leading-tight md:text-4xl">{section.title}</h2>
            {section.subtitle && <p className={`mt-3 ${mutedClass}`}>{section.subtitle}</p>}
          </div>
          {items.length > 0 && (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((item, idx) => (
                <Card
                  key={`${item.title}-${idx}`}
                  className={`overflow-hidden border-border/60 ${
                    isDark ? "border-white/15 bg-white/5 text-primary-foreground" : ""
                  }`}
                >
                  {item.image_url && (
                    <div className="aspect-[4/3] overflow-hidden">
                      <ContentImage
                        src={item.image_url}
                        alt={item.title}
                        className="size-full object-cover transition duration-500 hover:scale-105"
                      />
                    </div>
                  )}
                  <CardContent className="p-5">
                    {item.badge && (
                      <Badge variant="outline" className="mb-2 border-accent text-accent">
                        {item.badge}
                      </Badge>
                    )}
                    <h3 className="font-bold">{item.title}</h3>
                    {item.description && (
                      <p className={`mt-1.5 text-sm ${mutedClass}`}>{item.description}</p>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>
    );
  }

  if (section.type === "richtext") {
    return (
      <section className={`section-y ${bgClass}`}>
        <div className="container-page max-w-4xl">
          {section.eyebrow && <span className="eyebrow">{section.eyebrow}</span>}
          <h2 className="mt-3 text-3xl font-bold leading-tight md:text-4xl">{section.title}</h2>
          {section.subtitle && (
            <p className={`mt-3 text-base leading-relaxed md:text-lg ${mutedClass}`}>
              {section.subtitle}
            </p>
          )}
          {section.body && (
            <RichContent
              value={section.body}
              className={`mt-6 text-base leading-relaxed ${mutedClass}`}
            />
          )}
          {section.cta_label && (
            <div className="mt-7">
              <ActionLink
                href={section.cta_url}
                label={section.cta_label}
                className="bg-accent text-accent-foreground hover:bg-accent/90"
              />
            </div>
          )}
        </div>
      </section>
    );
  }

  // Default: "features" grid
  const gridCols =
    items.length === 2
      ? "md:grid-cols-2"
      : items.length === 4
        ? "sm:grid-cols-2 lg:grid-cols-4"
        : "md:grid-cols-2 lg:grid-cols-3";

  return (
    <section className={`section-y ${bgClass}`}>
      <div className="container-page">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            {section.eyebrow && <span className="eyebrow">{section.eyebrow}</span>}
            <h2 className="mt-3 text-3xl font-bold leading-tight md:text-4xl">{section.title}</h2>
            {section.subtitle && (
              <p className={`mt-3 text-base leading-relaxed ${mutedClass}`}>{section.subtitle}</p>
            )}
          </div>
          {section.cta_label && (
            <ActionLink
              href={section.cta_url}
              label={section.cta_label}
              variant={isDark ? "default" : "outline"}
              className={isDark ? "bg-accent text-accent-foreground hover:bg-accent/90" : ""}
            />
          )}
        </div>
        {items.length > 0 && (
          <div className={`mt-10 grid gap-5 ${gridCols}`}>
            {items.map((item, idx) => (
              <div
                key={`${item.title}-${idx}`}
                className={`flex h-full flex-col rounded-xl border p-6 transition-all hover:-translate-y-0.5 ${
                  isDark
                    ? "border-white/15 bg-white/5 hover:border-accent/60"
                    : "border-border/70 bg-card shadow-xs hover:border-accent hover:shadow-[var(--shadow-card)]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="grid size-10 place-items-center rounded-lg bg-accent/15 text-sm font-bold text-accent">
                    {item.value || String(idx + 1).padStart(2, "0")}
                  </span>
                  {item.badge && (
                    <Badge variant="outline" className="border-accent/50 text-accent">
                      {item.badge}
                    </Badge>
                  )}
                </div>
                <h3 className="mt-5 text-lg font-bold">{item.title}</h3>
                {item.description && (
                  <p className={`mt-2 text-sm leading-relaxed ${mutedClass}`}>{item.description}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
