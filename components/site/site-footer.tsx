import Link from "next/link";

import { AbhiKiyaLogo } from "@/components/brand/abhi-kiya-logo";
import { Separator } from "@/components/ui/separator";
import { legalLinks, site } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-5 py-12">
        <div className="flex flex-col justify-between gap-8 sm:flex-row sm:items-start">
          <div className="flex max-w-sm flex-col gap-3">
            <Link href="/" className="w-fit rounded-md focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none">
              <AbhiKiyaLogo size="lg" />
            </Link>
            <p className="text-sm leading-6 text-muted-foreground">
              Walk in ready. Branch-specific checklists from someone who visited that counter today.
            </p>
            <p className="flex flex-col gap-1 text-sm">
              <a className="text-foreground/80 hover:text-foreground" href={`mailto:${site.email}`}>
                {site.email}
              </a>
              <a className="text-foreground/80 hover:text-foreground" href={`mailto:${site.disputesEmail}`}>
                {site.disputesEmail}
              </a>
            </p>
          </div>
          <nav className="flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium" aria-label="Footer">
            {legalLinks.map((link) => (
              <Link key={link.href} href={link.href} className="text-foreground/80 hover:text-foreground">
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
        <Separator />
        <p className="text-sm text-muted-foreground">
          © 2026 {site.company} {site.city}.
        </p>
      </div>
    </footer>
  );
}
