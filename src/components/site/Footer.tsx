import { getRouteApi, Link } from "@tanstack/react-router";
import { Instagram, Linkedin, Mail, MapPin, Phone, Youtube } from "lucide-react";
import { safePublicUrl } from "@/lib/safe-url";

const rootRoute = getRouteApi("__root__");

export function Footer() {
  const { services, settings } = rootRoute.useLoaderData();
  const logoUrl = safePublicUrl(settings.logo_url);
  const socials = [
    { href: settings.social_linkedin, label: "LinkedIn", icon: Linkedin },
    { href: settings.social_instagram, label: "Instagram", icon: Instagram },
    { href: settings.social_youtube, label: "YouTube", icon: Youtube },
  ]
    .map((item) => ({ ...item, href: safePublicUrl(item.href, false) }))
    .filter((item) => item.href);

  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="container-page py-16">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="flex items-center gap-2.5">
              {logoUrl ? (
                <img
                  src={logoUrl}
                  alt={`Logo ${settings.company_name}`}
                  className="h-12 w-auto rounded-md bg-white/95 object-contain p-1"
                />
              ) : (
                <span className="grid size-10 place-items-center rounded-md bg-accent text-lg font-bold text-accent-foreground">
                  M
                </span>
              )}
              <span className="text-base font-bold tracking-tight">{settings.company_name}</span>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed opacity-80">
              {settings.company_description}
            </p>
            {(settings.contact_address || settings.contact_phone || settings.contact_email) && (
              <div className="mt-6 space-y-2.5 text-sm opacity-90">
                {settings.contact_address && (
                  <p className="flex items-start gap-2.5">
                    <MapPin className="mt-0.5 size-4 shrink-0 text-accent" />
                    {settings.contact_address}
                  </p>
                )}
                {settings.contact_phone && (
                  <a
                    href={`tel:${settings.contact_phone}`}
                    className="flex items-center gap-2.5 hover:text-accent"
                  >
                    <Phone className="size-4 shrink-0 text-accent" />
                    {settings.contact_phone}
                  </a>
                )}
                {settings.contact_email && (
                  <a
                    href={`mailto:${settings.contact_email}`}
                    className="flex items-center gap-2.5 hover:text-accent"
                  >
                    <Mail className="size-4 shrink-0 text-accent" />
                    {settings.contact_email}
                  </a>
                )}
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-8 lg:col-span-8 lg:grid-cols-3">
            <FooterCol
              title="Perusahaan"
              links={[
                { to: "/about", label: "Tentang Kami" },
                { to: "/careers", label: "Karir" },
                { to: "/contact", label: "Kontak" },
              ]}
            />
            {services.length > 0 && (
              <FooterCol
                title="Layanan"
                links={services.slice(0, 6).map((service) => ({
                  to: `/services/${service.slug}`,
                  label: service.title,
                }))}
              />
            )}
            <FooterCol
              title="Informasi"
              links={[
                { to: "/projects", label: "Portfolio Proyek" },
                { to: "/news", label: "Berita & Artikel" },
                { to: "/sustainability", label: "Sustainability" },
                { to: "/media", label: "Media Center" },
              ]}
            />
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-white/10 pt-6 text-xs opacity-80 md:flex-row md:items-center md:justify-between">
          <p>
            {settings.footer_copyright ||
              `© ${new Date().getFullYear()} ${settings.company_name}. Seluruh hak cipta dilindungi.`}
          </p>
          {socials.length > 0 && (
            <div className="flex items-center gap-4">
              {socials.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  aria-label={item.label}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-accent"
                >
                  <item.icon className="size-4" />
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: { to: string; label: string }[] }) {
  return (
    <div>
      <h4 className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-accent">
        {title}
      </h4>
      <ul className="space-y-2.5 text-sm">
        {links.map((link) => (
          <li key={`${link.to}-${link.label}`}>
            <Link
              to={link.to}
              className="opacity-85 transition hover:text-accent hover:opacity-100"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
