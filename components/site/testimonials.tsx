"use client";

import { useRef } from "react";

import { DualArch } from "@/components/brand/dual-arch";
import { SectionHeading } from "@/components/site/section-heading";
import { Badge } from "@/components/ui/badge";
import { testimonials } from "@/lib/content";
import { gsap, useGSAP } from "@/lib/gsap";

export function Testimonials() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const motion = gsap.matchMedia();
      motion.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".quote-card", {
          y: 24,
          duration: 0.7,
          ease: "power2.out",
          stagger: 0.1,
          immediateRender: false,
          scrollTrigger: {
            trigger: ".quote-grid",
            start: "top 82%",
            toggleActions: "play none none none",
          },
        });
      });
    },
    { scope: root },
  );

  return (
    <section id="testimonials" ref={root} className="relative scroll-mt-24 overflow-hidden py-20 sm:py-28">
      <DualArch className="opacity-80" />
      <div className="relative mx-auto flex w-full max-w-6xl flex-col gap-12 px-5">
        <SectionHeading eyebrow="Testimonials" title="Lahore, from both sides of the counter.">
          Fictional stories in the voice of seekers and guides. The branches are the ones the product is built for.
        </SectionHeading>
        <div className="quote-grid grid gap-4 md:grid-cols-2">
          {testimonials.map((item) => (
            <figure key={item.id} className="quote-card flex flex-col gap-4 rounded-2xl bg-card p-6 ring-1 ring-foreground/10">
              <blockquote className="text-base leading-7 text-pretty">“{item.quote}”</blockquote>
              <figcaption className="mt-auto flex flex-col gap-2">
                <Badge variant="secondary" className="w-fit">
                  {item.badge}
                </Badge>
                <p className="font-bold">
                  {item.name} <span className="font-medium text-muted-foreground">· {item.role}</span>
                </p>
                <p className="text-sm text-muted-foreground">{item.area}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
