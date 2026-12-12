import { getRouteApi, Link } from "@tanstack/react-router";
import {
  Facebook,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Twitter,
  Youtube,
} from "lucide-react";
import { safePublicUrl } from "@/lib/safe-url";

const rootRoute = getRouteApi("__root__");

export function Footer() {
  const { services, settings } = rootRoute.useLoaderData();
  const logoUrl = safePublicUrl(settings.logo_url);
  const socials = [
    { href: settings.social_linkedin, label: "LinkedIn", icon: Linkedin },
    { href: settings.social_instagram, label: "Instagram", icon: Instagram },
    { href: settings.social_facebook, label: "Facebook", icon: Facebook },
    { href: settings.social_twitter, label: "Twitter / X", icon: Twitter },
    { href: settings.social_youtube, label: "YouTube", icon: Youtube },
  ]
    .map((item) => ({ ...item, href: safePublicUrl(item.href, false) }))
    .filter((item) => item.href);

  const whatsappDigits = settings.contact_whatsapp.replace(/[^\d]/g, "");
  const whatsappUrl = whatsappDigits ? `https://wa.me/${whatsappDigits}` : "";

  return (
    <footer className="relative overflow-hidden bg-brand-gradient text-primary-foreground">
      <div className="pointer-events-none absolute inset-0 bg-grid-subtle opacity-30" />
      <div className="relative container-page py-16">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Link to="/" className="inline-flex items-center gap-3">
              {logoUrl ? (
                <img
                  src={logoUrl}
                  alt={`Logo ${settings.company_name}`}
                  className="h-11 w-auto rounded-lg bg-white/95 object-contain p-1.5 shadow-sm"
                />
              ) : (
                <span className="grid size-10 place-items-center rounded-lg bg-accent text-lg font-bold text-accent-foreground shadow-sm">
                  M
                </span>
              )}
              <div>
                <span className="block text-base font-bold tracking-tight">
                  {settings.company_name}
                </span>
                {settings.company_tagline && (
                  <span className="block text-[11px] text-primary-foreground/70">
                    {settings.company_tagline}
                  </span>
                )}
              </div>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-primary-foreground/80">
              {settings.company_description}
            </p>
            {(settings.contact_address ||
              settings.contact_phone ||
              settings.contact_email ||
              whatsappUrl) && (
              <div className="mt-6 space-y-2.5 text-sm text-primary-foreground/90">
                {settings.contact_address && (
                  <p className="flex items-start gap-2.5">
                    <MapPin className="mt-0.5 size-4 shrink-0 text-accent" />
                    <span>{settings.contact_address}</span>
                  </p>
                )}
                {settings.contact_phone && (
                  <a
                    href={`tel:${settings.contact_phone}`}
                    className="flex items-center gap-2.5 transition-colors hover:text-accent"
                  >
                    <Phone className="size-4 shrink-0 text-accent" />
                    <span>{settings.contact_phone}</span>
                  </a>
                )}
                {settings.contact_email && (
                  <a
                    href={`mailto:${settings.contact_email}`}
                    className="flex items-center gap-2.5 transition-colors hover:text-accent"
                  >
                    <Mail className="size-4 shrink-0 text-accent" />
                    <span>{settings.contact_email}</span>
                  </a>
                )}
                {whatsappUrl && (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2.5 transition-colors hover:text-accent"
                  >
                    <MessageCircle className="size-4 shrink-0 text-accent" />
                    <span>WhatsApp: {settings.contact_whatsapp}</span>
                  </a>
                )}
              </div>
            )}
          </div>

          <div
            className={`grid grid-cols-2 gap-8 lg:col-span-8 ${
              services.length > 0 ? "sm:grid-cols-3" : "sm:grid-cols-2 lg:pl-12"
            }`}
          >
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

        <div className="mt-12 flex flex-col gap-4 border-t border-white/15 pt-6 text-xs text-primary-foreground/75 md:flex-row md:items-center md:justify-between">
          <p>
            {settings.footer_copyright ||
              `© ${new Date().getFullYear()} ${settings.company_name}. Seluruh hak cipta dilindungi.`}
          </p>
          {socials.length > 0 && (
            <div className="flex items-center gap-2.5">
              {socials.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  aria-label={item.label}
                  target="_blank"
                  rel="noreferrer"
                  className="grid size-8 place-items-center rounded-md border border-white/15 bg-white/5 text-primary-foreground/85 transition-colors hover:border-accent hover:bg-accent hover:text-accent-foreground"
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
      <h4 className="mb-4 text-xs font-bold uppercase tracking-[0.16em] text-accent">{title}</h4>
      <ul className="space-y-2.5 text-sm">
        {links.map((link) => (
          <li key={`${link.to}-${link.label}`}>
            <Link
              to={link.to}
              className="text-primary-foreground/80 transition-colors hover:text-accent"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
