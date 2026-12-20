import Link from "next/link";

import { AbhiKiyaLogo } from "@/components/brand/abhi-kiya-logo";
import { LandingButton } from "@/components/site/landing-button";
import { site } from "@/lib/site";

const productLinks = [
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#safety", label: "Safety" },
  { href: "/#for-guides", label: "For guides" },
  { href: "/#offices", label: "Offices" },
] as const;

const supportLinks = [
  { href: "/#faq", label: "FAQ" },
  { href: `mailto:${site.email}`, label: "Help centre" },
  { href: `mailto:${site.disputesEmail}`, label: "Report a problem" },
] as const;

const legalLinks = [
  { href: "/terms", label: "Terms of use" },
  { href: "/privacy", label: "Privacy policy" },
  { href: "/terms", label: "Guide rules" },
] as const;

function FooterColumn({
  title,
  links,
}: {
  title: string;
  links: readonly { href: string; label: string }[];
}) {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-[15px] font-bold text-[#1E1916]">{title}</p>
      <ul className="flex flex-col gap-2.5">
        {links.map((link) => (
          <li key={link.label}>
            {link.href.startsWith("mailto:") ? (
              <a href={link.href} className="text-[14px] text-[#6F675F] hover:text-[#C64F00]">
                {link.label}
              </a>
            ) : (
              <Link href={link.href} className="text-[14px] text-[#6F675F] hover:text-[#C64F00]">
                {link.label}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SiteFooter() {
  return (
    <footer className="bg-white">
      <div className="mx-auto flex w-full max-w-[1120px] flex-col gap-10 px-5 py-12 lg:px-6 lg:py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.3fr_repeat(4,minmax(0,1fr))]">
          <div className="flex max-w-xs flex-col gap-4">
            <Link href="/" className="w-fit rounded-md focus-visible:ring-3 focus-visible:ring-[#C64F00]/40 focus-visible:outline-none">
              <AbhiKiyaLogo size="header" />
            </Link>
            <p className="text-[14px] leading-6 text-[#6F675F]">
              Talk to someone who was just
              <br />
              there. Visit once. Go prepared.
            </p>
            <div className="flex flex-col items-start gap-3 rounded-2xl bg-[#FEF5EC] p-4">
              <p className="text-[14px] font-medium text-[#1E1916]">Visited an office recently?</p>
              <LandingButton href="/register?role=guide" className="min-h-10 px-4 text-[14px]">
                Become a guide
              </LandingButton>
            </div>
          </div>
          <FooterColumn title="Product" links={productLinks} />
          <FooterColumn title="Support" links={supportLinks} />
          <FooterColumn title="Legal" links={legalLinks} />
          <div className="flex flex-col gap-3">
            <p className="text-[15px] font-bold text-[#1E1916]">Contact</p>
            <p className="text-[14px] leading-6 text-[#6F675F]">
              Questions or feedback?
              <br />
              Write to us.
            </p>
            <a href={`mailto:${site.email}`} className="text-[14px] font-medium text-[#C64F00] hover:underline">
              {site.email}
            </a>
          </div>
        </div>
        <div className="flex flex-col gap-3 border-t border-[#EFE6DC] pt-6 text-[13px] text-[#8A8178] sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Abhi Kiya. All rights reserved.</p>
          <p>Made by CTRL + Trio</p>
        </div>
      </div>
    </footer>
  );
}
