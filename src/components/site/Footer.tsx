import { Link } from "@tanstack/react-router";
import { Mail, MapPin, Phone, Linkedin, Instagram, Youtube } from "lucide-react";
import { COMPANY, SERVICES } from "@/lib/site-data";

export function Footer() {
  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="container-page py-16">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="flex items-center gap-2.5">
              <span className="grid size-10 place-items-center rounded-md bg-accent text-accent-foreground font-bold text-lg">
                M
              </span>
              <span className="text-base font-bold tracking-tight">MAHESA PILAR UTAMA</span>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed opacity-80">
              {COMPANY.description}
            </p>
            <div className="mt-6 space-y-2.5 text-sm opacity-90">
              <p className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 size-4 shrink-0 text-accent" />
                {COMPANY.address}
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="size-4 shrink-0 text-accent" />
                {COMPANY.phone}
              </p>
              <p className="flex items-center gap-2.5">
                <Mail className="size-4 shrink-0 text-accent" />
                {COMPANY.email}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 lg:col-span-8 lg:grid-cols-4">
            <FooterCol
              title="Perusahaan"
              links={[
                { to: "/about", label: "Tentang Kami" },
                { to: "/about", label: "Visi & Misi" },
                { to: "/about", label: "Kepemimpinan" },
                { to: "/careers", label: "Karir" },
              ]}
            />
            <FooterCol
              title="Layanan"
              links={SERVICES.slice(0, 5).map((s) => ({
                to: `/services/${s.slug}`,
                label: s.title,
              }))}
            />
            <FooterCol
              title="Informasi"
              links={[
                { to: "/projects", label: "Portfolio Proyek" },
                { to: "/news", label: "Berita & Artikel" },
                { to: "/sustainability", label: "Sustainability" },
                { to: "/media", label: "Media Center" },
              ]}
            />
            <FooterCol
              title="Bantuan"
              links={[
                { to: "/contact", label: "Kontak" },
                { to: "/contact", label: "Kantor Cabang" },
                { to: "/careers", label: "Lowongan" },
                { to: "/media", label: "Annual Report" },
              ]}
            />
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-white/10 pt-6 text-xs opacity-80 md:flex-row md:items-center md:justify-between">
          <p>
            © {new Date().getFullYear()} {COMPANY.name}. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <a href={COMPANY.social.linkedin} aria-label="LinkedIn" className="hover:text-accent">
              <Linkedin className="size-4" />
            </a>
            <a href={COMPANY.social.instagram} aria-label="Instagram" className="hover:text-accent">
              <Instagram className="size-4" />
            </a>
            <a href={COMPANY.social.youtube} aria-label="YouTube" className="hover:text-accent">
              <Youtube className="size-4" />
            </a>
          </div>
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
        {links.map((l) => (
          <li key={l.label}>
            <Link to={l.to} className="opacity-85 transition hover:text-accent hover:opacity-100">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
