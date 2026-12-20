import Link from "next/link";

import { cn } from "@/lib/utils";

const variants = {
  primary:
    "bg-[#C64F00] text-white hover:bg-[#B04600] focus-visible:ring-[#C64F00]/40",
  secondary:
    "border border-[#C64F00] bg-white text-[#C64F00] hover:bg-[#FFF4EA] focus-visible:ring-[#C64F00]/30",
  light:
    "bg-white text-[#C64F00] hover:bg-[#FFF4EA] focus-visible:ring-white/50",
  ghost:
    "text-[#1E1916] hover:text-[#C64F00] focus-visible:ring-[#C64F00]/30",
} as const;

export function LandingButton({
  href,
  children,
  variant = "primary",
  className,
}: {
  href: string;
  children: React.ReactNode;
  variant?: keyof typeof variants;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex min-h-11 items-center justify-center rounded-full px-5 text-[15px] font-semibold transition-colors outline-none focus-visible:ring-3",
        variants[variant],
        className,
      )}
    >
      {children}
    </Link>
  );
}
