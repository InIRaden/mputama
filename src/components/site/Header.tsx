import { Link, useRouterState } from "@tanstack/react-router";
import { Menu, X, Phone } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { COMPANY } from "@/lib/site-data";

const NAV = [
  { to: "/", label: "Beranda" },
  { to: "/about", label: "Tentang Kami" },
  { to: "/services", label: "Layanan" },
  { to: "/projects", label: "Proyek" },
  { to: "/news", label: "Berita" },
  { to: "/careers", label: "Karir" },
  { to: "/sustainability", label: "Sustainability" },
  { to: "/media", label: "Media" },
  { to: "/contact", label: "Kontak" },
] as const;

export function Header() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/85 backdrop-blur supports-[backdrop-filter]:bg-background/70">
      <div className="hidden border-b border-border/60 bg-primary text-primary-foreground md:block">
        <div className="container-page flex h-9 items-center justify-between text-xs">
          <div className="flex items-center gap-5 opacity-90">
            <span className="inline-flex items-center gap-1.5"><Phone className="size-3.5" /> {COMPANY.phone}</span>
            <span>{COMPANY.email}</span>
          </div>
          <div className="opacity-80">Indonesian Stock Exchange: MPU • ID / EN</div>
        </div>
      </div>

      <div className="container-page flex h-16 items-center justify-between gap-4 lg:h-20">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="grid size-10 place-items-center rounded-md bg-primary text-primary-foreground font-bold text-lg tracking-tight">
            M
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-sm font-bold tracking-tight">MAHESA PILAR UTAMA</span>
            <span className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">Engineering · Construction · EPC</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {NAV.map((item) => {
            const active = item.to === "/" ? pathname === "/" : pathname.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={[
                  "relative rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground",
                ].join(" ")}
              >
                {item.label}
                {active && (
                  <span className="absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-accent" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <Button asChild variant="default" className="bg-accent text-accent-foreground hover:bg-accent/90">
            <Link to="/contact">Konsultasi Proyek</Link>
          </Button>
        </div>

        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild className="lg:hidden">
            <Button variant="ghost" size="icon" aria-label="Buka menu">
              {open ? <X /> : <Menu />}
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-[88%] sm:w-[420px] p-0">
            <div className="flex h-full flex-col">
              <div className="border-b p-5">
                <span className="text-base font-bold tracking-tight">MAHESA PILAR UTAMA</span>
              </div>
              <nav className="flex flex-1 flex-col p-3">
                {NAV.map((item) => {
                  const active = item.to === "/" ? pathname === "/" : pathname.startsWith(item.to);
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setOpen(false)}
                      className={[
                        "rounded-md px-3 py-3 text-base font-medium",
                        active ? "bg-secondary text-foreground" : "text-muted-foreground hover:bg-secondary",
                      ].join(" ")}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
              <div className="border-t p-4">
                <Button asChild className="w-full bg-accent text-accent-foreground hover:bg-accent/90">
                  <Link to="/contact" onClick={() => setOpen(false)}>Konsultasi Proyek</Link>
                </Button>
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
