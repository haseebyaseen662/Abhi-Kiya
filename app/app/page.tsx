import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { Dashboard } from "@/components/app/dashboard";
import { PhoneCase } from "@/components/brand/phone-case";

export const metadata: Metadata = {
  title: "Mobile app",
  description: "The Abhi Kiya mobile preview. Search a Lahore branch, open a verified guide, and see the Rs 50 unlock.",
};

export default function AppPreviewPage() {
  return (
    <div className="min-h-dvh bg-background md:bg-secondary md:px-8 md:py-10">
      <div className="h-dvh md:hidden">
        <Dashboard heading="h1" />
      </div>
      <div className="relative mx-auto hidden w-full max-w-[430px] md:block">
        <Link
          href="/"
          className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-foreground/80 hover:text-foreground"
        >
          <ArrowLeft strokeWidth={2} className="size-4" />
          Back to Website
        </Link>
        <PhoneCase className="h-[min(860px,calc(100dvh-8rem))]">
          <Dashboard heading="h1" />
        </PhoneCase>
      </div>
    </div>
  );
}
