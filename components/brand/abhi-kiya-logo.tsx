import Image from "next/image";

import logo from "@/public/brand/abhi-kiya-logo.png";
import { cn } from "@/lib/utils";

type AbhiKiyaLogoProps = {
  className?: string;
  size?: "sm" | "app" | "nav" | "header" | "md" | "lg";
};

const heights = {
  sm: 40,
  app: 56,
  nav: 64,
  header: 36,
  md: 64,
  lg: 76,
} as const;

export function AbhiKiyaLogo({ className, size = "md" }: AbhiKiyaLogoProps) {
  const height = heights[size];

  return (
    <span className={cn("inline-block w-fit max-w-full", className)}>
      <Image
        src={logo}
        alt="Abhi Kiya"
        height={height}
        quality={100}
        loading="eager"
        className="block h-auto max-w-full object-contain object-left"
        style={{ height, width: "auto", maxWidth: "100%" }}
      />
    </span>
  );
}
