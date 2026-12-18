import Link from "next/link";

import { AbhiKiyaLogo } from "@/components/brand/abhi-kiya-logo";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-lg flex-col items-start justify-center gap-6 px-5">
      <AbhiKiyaLogo size="nav" />
      <div className="flex flex-col gap-3">
        <h1 className="text-4xl font-extrabold tracking-tight">This page is not on the list.</h1>
        <p className="text-lg text-muted-foreground">The branch you asked for is not on Abhi Kiya.</p>
      </div>
      <div className="flex flex-wrap gap-3">
        <Link href="/" className={cn(buttonVariants({ variant: "ink", size: "xl" }))}>
          Back to the website
        </Link>
        <Link href="/register" className={cn(buttonVariants({ variant: "outline", size: "xl" }))}>
          Register
        </Link>
      </div>
    </main>
  );
}
