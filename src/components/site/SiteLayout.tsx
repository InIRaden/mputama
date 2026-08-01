import type { ReactNode } from "react";
import { Header } from "./Header";
import { Footer } from "./Footer";

export function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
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
    <section className="bg-brand-gradient text-primary-foreground">
      <div className="container-page py-16 md:py-24">
        <span className="eyebrow text-accent">{eyebrow}</span>
        <h1 className="mt-4 text-3xl font-bold leading-tight md:text-5xl lg:text-6xl max-w-4xl">
          {title}
        </h1>
        {description && (
          <p className="mt-5 max-w-2xl text-base leading-relaxed opacity-85 md:text-lg">
            {description}
          </p>
        )}
      </div>
    </section>
  );
}
