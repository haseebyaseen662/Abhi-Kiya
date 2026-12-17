"use client";

import { useRef } from "react";
import { BadgeCheck, MapPin, MessagesSquare } from "lucide-react";

import { DualArch } from "@/components/brand/dual-arch";
import { SectionHeading } from "@/components/site/section-heading";
import { steps } from "@/lib/content";
import { gsap, useGSAP } from "@/lib/gsap";

const icons = [MapPin, BadgeCheck, MessagesSquare];

export function Solution() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const motion = gsap.matchMedia();
      motion.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".step-card", {
          y: 28,
          duration: 0.7,
          ease: "power2.out",
          stagger: 0.12,
          immediateRender: false,
          scrollTrigger: {
            trigger: ".step-grid",
            start: "top 80%",
            toggleActions: "play none none none",
          },
        });
      });
    },
    { scope: root },
  );

  return (
    <section id="solution" ref={root} className="relative scroll-mt-24 overflow-hidden py-20 sm:py-28">
      <DualArch className="opacity-80" />
      <div className="relative mx-auto flex w-full max-w-6xl flex-col gap-12 px-5">
        <SectionHeading eyebrow="Our solution" title="Three steps between you and the right counter.">
          Abhi Kiya connects a seeker who is about to go with a guide who just walked out of the same branch.
        </SectionHeading>
        <ol className="step-grid relative grid gap-4 lg:grid-cols-3">
          <div className="pointer-events-none absolute top-12 right-[16%] left-[16%] hidden h-px bg-frame lg:block" />
          {steps.map((step, index) => {
            const Icon = icons[index] ?? MapPin;
            return (
              <li key={step.id} className="step-card flex flex-col gap-4 rounded-2xl bg-card p-6 ring-1 ring-foreground/10">
                <div className="flex items-center justify-between">
                  <span className="grid size-14 place-items-center rounded-full bg-secondary">
                    <Icon strokeWidth={2} className="size-6" />
                  </span>
                  <span className="text-sm font-bold tracking-[0.16em] text-primary">{step.step}</span>
                </div>
                <h3 className="text-xl font-extrabold tracking-tight text-balance">{step.title}</h3>
                <p className="text-sm leading-6 text-pretty text-muted-foreground">{step.body}</p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
