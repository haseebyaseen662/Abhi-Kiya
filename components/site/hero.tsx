"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { PhoneCase } from "@/components/brand/phone-case";
import { buttonVariants } from "@/components/ui/button";
import { gsap, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";

export function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const motion = gsap.matchMedia();
      motion.add("(prefers-reduced-motion: no-preference)", () => {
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
    <section ref={root} className="relative">
      <div className="relative mx-auto grid w-full max-w-6xl items-center gap-12 px-5 py-14 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:py-16">
        <div className="flex flex-col items-start gap-6">
          <p className="text-sm font-semibold tracking-[0.16em] text-primary uppercase">
            NADRA · LESCO · SNGPL · Passport · Excise
          </p>
          <div className="flex flex-col gap-4">
            <h1 className="text-5xl font-extrabold tracking-[-0.045em] text-balance sm:text-7xl">Walk in ready.</h1>
            <p className="max-w-xl text-lg leading-8 text-pretty text-muted-foreground">
              The counter changes the list by branch. Abhi Kiya shows what that exact NADRA, LESCO, SNGPL, Passport, or
              Excise window asked for today, before you leave home.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link href="/register?role=seeker" className={cn(buttonVariants({ variant: "ink", size: "xl" }))}>
              Register as a Seeker
              <ArrowRight data-icon="inline-end" className="text-primary" />
            </Link>
            <Link href="/register?role=guide" className={cn(buttonVariants({ variant: "outline", size: "xl" }))}>
              Earn as a Guide
            </Link>
          </div>
        </div>
        <div className="hero-phone will-change-transform mx-auto w-full max-w-[380px] px-1">
          <PhoneCase bleed className="aspect-[390/844] h-auto">
            <Image
              src="/images/app-preview.png"
              alt="Abhi Kiya dashboard with a verified NADRA Shimla Pahari checklist"
              fill
              priority
              sizes="380px"
              className="object-cover object-top"
            />
          </PhoneCase>
        </div>
      </div>
    </section>
  );
}
