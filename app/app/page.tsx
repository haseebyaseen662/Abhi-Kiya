import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { Dashboard } from "@/components/app/dashboard";

export const metadata: Metadata = {
  title: "Mobile app",
  description: "The Abhi Kiya mobile preview. Search a Lahore branch, open a verified guide, and see the Rs 50 unlock.",
};

export default function AppPreviewPage() {
  return (
    <div className="min-h-dvh bg-background md:bg-secondary md:px-6 md:py-8">
      <div className="relative mx-auto w-full max-w-[430px]">
        <Link
          href="/"
          className="mb-3 hidden items-center gap-2 text-sm font-medium text-foreground/80 hover:text-foreground md:inline-flex"
        >
          <ArrowLeft strokeWidth={2} className="size-4" />
          Back to Website
        </Link>
        <div className="h-dvh overflow-hidden bg-background md:h-[min(900px,calc(100dvh-6.5rem))] md:rounded-[2rem] md:shadow-[0_30px_80px_-36px_rgba(20,21,24,0.55)] md:ring-1 md:ring-foreground/10">
          <Dashboard heading="h1" />
        </div>
      </div>
    </div>
  );
}
