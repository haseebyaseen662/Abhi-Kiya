import Link from "next/link";

import { legalLinks, site } from "@/lib/site";

export function LegalDocument({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <article className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-5 py-16">
      <header className="flex flex-col gap-3">
        <p className="text-sm font-semibold text-primary">{site.company}</p>
        <h1 className="text-4xl font-extrabold tracking-tight text-balance">{title}</h1>
        <p className="text-lg leading-8 text-pretty text-muted-foreground">{description}</p>
        <p className="text-sm text-muted-foreground">
          Last updated {site.updated} · {site.city}
        </p>
      </header>
      <div className="flex flex-col gap-8 text-[15px] leading-7">{children}</div>
      <nav className="flex flex-wrap gap-x-5 gap-y-2 border-t border-border pt-6 text-sm font-medium" aria-label="Policies">
        {legalLinks.map((link) => (
          <Link key={link.href} href={link.href} className="text-foreground/80 hover:text-foreground">
            {link.label}
          </Link>
        ))}
      </nav>
    </article>
  );
}

export function LegalSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-xl font-bold tracking-tight">{title}</h2>
      {children}
    </section>
  );
}
