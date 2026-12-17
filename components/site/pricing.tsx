"use client";

import { useRef } from "react";
import Link from "next/link";

import { DualArch } from "@/components/brand/dual-arch";
import { SectionHeading } from "@/components/site/section-heading";
import { Badge } from "@/components/ui/badge";
import { gsap, useGSAP } from "@/lib/gsap";

const splits = [
  {
    amount: "Rs 40",
    title: "Verified guide",
    body: "Paid to the person who visited that branch and wrote the checklist.",
  },
  {
    amount: "Rs 10",
    title: "Platform fee",
    body: "Kept by Abhi Kiya for the booking, the chat, and refund protection.",
  },
  {
    amount: "Rs 25",
    title: "Refund protection",
    body: "Returned automatically when a checklist issue is reported. Not an extra charge.",
  },
];

const methods = ["JazzCash", "Easypaisa", "Raast", "Debit Card"];

export function Pricing() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const motion = gsap.matchMedia();
      motion.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".price-card", {
          y: 24,
          duration: 0.7,
          ease: "power2.out",
          stagger: 0.1,
          immediateRender: false,
          scrollTrigger: {
            trigger: ".price-grid",
            start: "top 82%",
            toggleActions: "play none none none",
          },
        });
      });
    },
    { scope: root },
  );

  return (
    <section id="pricing" ref={root} className="relative scroll-mt-24 overflow-hidden py-20 sm:py-28">
      <DualArch className="opacity-80" />
      <div className="relative mx-auto flex w-full max-w-6xl flex-col gap-12 px-5">
        <SectionHeading eyebrow="Transparent pricing" title="Rs 50. You can see where it goes.">
          One booking unlocks one verified checklist and live chat with that guide.
        </SectionHeading>
        <div className="flex flex-col items-center gap-2 text-center">
          <p className="text-7xl font-extrabold tracking-[-0.05em] text-primary sm:text-8xl">Rs 50</p>
          <p className="text-lg text-muted-foreground">per booking, paid by the seeker</p>
        </div>
        <div className="price-grid grid gap-4 lg:grid-cols-3">
          {splits.map((split) => (
            <article key={split.title} className="price-card flex flex-col gap-3 rounded-2xl bg-card p-6 text-center ring-1 ring-foreground/10">
              <p className="text-4xl font-extrabold tracking-tight">{split.amount}</p>
              <h3 className="text-lg font-bold">{split.title}</h3>
              <p className="text-sm leading-6 text-pretty text-muted-foreground">{split.body}</p>
            </article>
          ))}
        </div>
        <div className="flex flex-col items-center gap-4 rounded-2xl bg-secondary px-5 py-6 text-center">
          <p className="max-w-2xl text-base leading-7 text-pretty">
            Rs 40 plus Rs 10 is the Rs 50 you pay. The Rs 25 is the part that comes back if the list does not match
            what that branch asked. Pakistani payments are collected by{" "}
            <Link href="https://rapidgateway.pk" className="font-semibold text-primary underline-offset-4 hover:underline" target="_blank" rel="noopener noreferrer">
              Rapid Gateway
            </Link>
            .
          </p>
          <ul className="flex flex-wrap items-center justify-center gap-2">
            {methods.map((method) => (
              <li key={method}>
                <Badge variant="outline">{method}</Badge>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
