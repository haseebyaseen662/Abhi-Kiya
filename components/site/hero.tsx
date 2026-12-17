"use client";

import { useRef } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { DualArch } from "@/components/brand/dual-arch";
import { Dashboard } from "@/components/app/dashboard";
import { buttonVariants } from "@/components/ui/button";
import { gsap, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";

const facts = [
  { value: "Rs 50", label: "per booking" },
  { value: "Rs 40", label: "to the guide" },
  { value: "Rs 25", label: "refund protection" },
];

export function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const motion = gsap.matchMedia();
      motion.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.to(".arch-pair", {
          y: 12,
          duration: 3.4,
          ease: "sine.inOut",
          repeat: -1,
          yoyo: true,
        });
        gsap.from(".hero-phone", {
          y: 20,
          duration: 0.9,
          ease: "power2.out",
        });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative overflow-hidden">
      <DualArch />
      <div className="relative mx-auto grid w-full max-w-6xl items-center gap-12 px-5 py-14 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:py-16">
        <div className="flex flex-col items-start gap-6">
          <p className="text-sm font-semibold tracking-[0.16em] text-primary uppercase">
            NADRA · LESCO · SNGPL · Passport
          </p>
          <div className="flex flex-col gap-4">
            <h1 className="text-5xl font-extrabold tracking-[-0.045em] text-balance sm:text-7xl">Walk in ready.</h1>
            <p className="max-w-xl text-lg leading-8 text-pretty text-muted-foreground">
              Know the exact documents for your Lahore branch before you leave home. A verified checklist from someone
              who stood at that counter today, then a live chat if one line is unclear.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link href="/app" className={cn(buttonVariants({ variant: "ink", size: "xl" }))}>
              Open Mobile App
              <ArrowRight data-icon="inline-end" className="text-primary" />
            </Link>
            <Link href="/#solution" className={cn(buttonVariants({ variant: "outline", size: "xl" }))}>
              See How It Works
            </Link>
          </div>
          <dl className="grid w-full max-w-lg grid-cols-3 gap-3 pt-2">
            {facts.map((fact) => (
              <div key={fact.label} className="flex flex-col gap-1 rounded-2xl bg-card px-3 py-3 ring-1 ring-foreground/10">
                <dt className="text-lg font-extrabold tracking-tight text-primary">{fact.value}</dt>
                <dd className="text-xs leading-4 text-muted-foreground">{fact.label}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="hero-phone will-change-transform mx-auto w-full max-w-[390px]">
          <div className="h-[540px] overflow-hidden rounded-[2rem] bg-background shadow-[0_30px_70px_-36px_rgba(20,21,24,0.65)] ring-1 ring-foreground/10 sm:h-[640px]">
            <Dashboard />
          </div>
          <p className="mt-3 text-center text-sm text-muted-foreground">Interactive preview. Scroll inside the phone.</p>
        </div>
      </div>
    </section>
  );
}
