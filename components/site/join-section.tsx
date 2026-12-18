import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function JoinSection() {
  return (
    <section className="px-5 py-20 sm:py-28">
      <div className="mx-auto flex w-full max-w-3xl flex-col items-center gap-6 text-center">
        <p className="text-sm font-semibold tracking-[0.16em] text-primary uppercase">Get started</p>
        <h2 className="text-4xl font-extrabold tracking-tight text-balance sm:text-5xl">Which side of the counter are you on?</h2>
        <p className="max-w-xl text-lg leading-8 text-pretty text-muted-foreground">
          Seekers get a verified checklist and live chat before NADRA, LESCO, SNGPL, Passport, or Excise. Guides share
          what the counter asked today and earn Rs 40 per booking.
        </p>
        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <Link href="/register?role=seeker" className={cn(buttonVariants({ variant: "ink", size: "xl" }))}>
            Register as a Seeker
            <ArrowRight data-icon="inline-end" className="text-primary" />
          </Link>
          <Link href="/register?role=guide" className={cn(buttonVariants({ variant: "outline", size: "xl" }))}>
            Earn as a Guide
          </Link>
        </div>
        <Link href="/login" className="text-sm font-medium text-foreground/80 hover:text-foreground">
          Already have an account? Log in
        </Link>
      </div>
    </section>
  );
}
