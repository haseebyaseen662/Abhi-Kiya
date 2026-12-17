import Link from "next/link";
import { ArrowRight, MessageCircle, ShieldCheck, BadgeCheck } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const points = [
  {
    icon: BadgeCheck,
    title: "Same-day checklist",
    body: "A visitor who left that branch today lists the documents the window actually took.",
  },
  {
    icon: MessageCircle,
    title: "Live 1-on-1 chat",
    body: "Ask about that branch before you travel. One precise answer, not a city-wide guess.",
  },
  {
    icon: ShieldCheck,
    title: "Rs 25 back if the list is short",
    body: "If the counter asks for something the checklist missed, Rs 25 of your booking comes back.",
  },
];

const methods = ["JazzCash", "Easypaisa", "Raast", "Debit Card"];

export function SeekersSection() {
  return (
    <section id="seekers" className="scroll-mt-28 px-5 py-20 sm:py-28">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-10">
        <div className="mx-auto flex max-w-2xl flex-col items-center gap-3 text-center">
          <p className="text-sm font-semibold tracking-[0.16em] text-primary uppercase">For seekers</p>
          <h2 className="text-4xl font-extrabold tracking-tight text-balance sm:text-5xl">Leave home with the right papers.</h2>
          <p className="text-lg leading-8 text-pretty text-muted-foreground">
            Pick the exact NADRA, LESCO, SNGPL, Passport, or Excise branch. Unlock what a recent visitor was asked for,
            then chat if one line is unclear.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {points.map((point) => (
            <article key={point.title} className="flex flex-col gap-4 rounded-2xl bg-card p-6 ring-1 ring-foreground/10">
              <span className="grid size-12 place-items-center rounded-full bg-secondary">
                <point.icon strokeWidth={2} className="size-6" />
              </span>
              <h3 className="text-xl font-extrabold tracking-tight">{point.title}</h3>
              <p className="text-sm leading-6 text-pretty text-muted-foreground">{point.body}</p>
            </article>
          ))}
        </div>
        <div className="flex flex-col items-center gap-4 rounded-2xl bg-secondary px-5 py-6 text-center">
          <p className="text-5xl font-extrabold tracking-tight text-primary">Rs 50</p>
          <p className="max-w-xl text-base leading-7 text-pretty">
            One flat booking. Pay securely using JazzCash, Easypaisa, Raast, or Debit Card.
          </p>
          <ul className="flex flex-wrap items-center justify-center gap-2">
            {methods.map((method) => (
              <li key={method}>
                <Badge variant="outline">{method}</Badge>
              </li>
            ))}
          </ul>
          <Link href="/register?role=seeker" className={cn(buttonVariants({ variant: "ink", size: "xl" }))}>
            Register as a Seeker
            <ArrowRight data-icon="inline-end" className="text-primary" />
          </Link>
        </div>
      </div>
    </section>
  );
}
