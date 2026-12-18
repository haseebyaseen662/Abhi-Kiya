"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { MobileApp } from "@/components/app/mobile-app";
import { PhoneCase } from "@/components/brand/phone-case";
import type { AppSnapshot } from "@/lib/app-types";

export function AppFrame({ snapshot }: { snapshot: AppSnapshot }) {
  const [wide, setWide] = useState<boolean | null>(null);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 768px)");
    const update = () => setWide(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  if (wide === null) return <div className="min-h-dvh bg-background" />;

  if (!wide) {
    return (
      <div className="h-dvh bg-background">
        <MobileApp snapshot={snapshot} />
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-secondary px-8 py-10">
      <div className="relative mx-auto w-full max-w-[430px]">
        <Link href="/" className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-foreground/80 hover:text-foreground">
          <ArrowLeft strokeWidth={2} className="size-4" />
          Back to Website
        </Link>
        <PhoneCase className="h-[min(860px,calc(100dvh-8rem))]">
          <MobileApp snapshot={snapshot} />
        </PhoneCase>
      </div>
    </div>
  );
}
