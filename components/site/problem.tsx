"use client";

import { useRef } from "react";

import { DualArch } from "@/components/brand/dual-arch";
import { problems } from "@/lib/content";
import { gsap, useGSAP } from "@/lib/gsap";

function StoryCard({ item }: { item: (typeof problems)[number] }) {
  return (
    <article className="flex h-full flex-col gap-4 rounded-2xl bg-card p-5 ring-1 ring-foreground/10 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold tracking-[0.14em] text-primary uppercase">{item.office}</p>
          <h3 className="mt-1 text-2xl font-extrabold tracking-tight">
            {item.place}
            <span className="text-muted-foreground"> · {item.service}</span>
          </h3>
        </div>
        <p className="rounded-full bg-secondary px-3 py-1 text-sm font-semibold">{item.time}</p>
      </div>
      <p className="text-base leading-7 text-pretty text-foreground/90">{item.story}</p>
      <div className="mt-auto flex flex-col gap-2">
        <p className="text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase">In the folder</p>
        <ul className="flex flex-wrap gap-2">
          {item.brought.map((chip) => (
            <li key={chip} className="rounded-full bg-muted px-3 py-1 text-sm">
              {chip}
            </li>
          ))}
          <li className="rounded-full bg-primary px-3 py-1 text-sm font-semibold text-primary-foreground">
            Asked for: {item.rejected}
          </li>
        </ul>
        <p className="text-sm font-medium text-foreground">{item.lost}</p>
      </div>
    </article>
  );
}

export function Problem() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const motion = gsap.matchMedia();
      const stage = root.current?.querySelector<HTMLElement>("[data-story='stage']");
      const stack = root.current?.querySelector<HTMLElement>("[data-story='stack']");

      motion.add("(max-width: 1023px) and (prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-story='stack'] .story-card", {
          y: 24,
          duration: 0.7,
          ease: "power2.out",
          stagger: 0.08,
          immediateRender: false,
          scrollTrigger: {
            trigger: "[data-story='stack']",
            start: "top 80%",
            toggleActions: "play none none none",
          },
        });
      });

      motion.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        if (!stage || !stack) return;
        stage.classList.remove("hidden");
        stack.classList.add("hidden");

        const beats = gsap.utils.toArray<HTMLElement>(".problem-beat");
        const steps = gsap.utils.toArray<HTMLElement>(".problem-step");
        gsap.set(beats, { autoAlpha: 0, y: 16 });
        gsap.set(beats[0], { autoAlpha: 1, y: 0 });
        gsap.set(".day-bar", { scaleX: 0.18 });

        const timeline = gsap.timeline({
          defaults: { ease: "power1.inOut" },
          scrollTrigger: {
            trigger: "[data-story='pin']",
            start: "top top",
            end: "+=2200",
            pin: true,
            scrub: 0.45,
            onUpdate: (self) => {
              const index = Math.min(problems.length - 1, Math.floor(self.progress * problems.length));
              steps.forEach((step, stepIndex) => {
                step.dataset.active = stepIndex === index ? "true" : "false";
              });
            },
          },
        });

        timeline.to(".day-bar", { scaleX: 1, ease: "none", duration: problems.length }, 0);
        beats.forEach((beat, index) => {
          if (index === 0) return;
          timeline.to(beats[index - 1], { autoAlpha: 0, y: -14, duration: 0.35 }, index);
          timeline.fromTo(beat, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.4 }, index + 0.05);
        });

        return () => {
          stage.classList.add("hidden");
          stack.classList.remove("hidden");
          steps.forEach((step, stepIndex) => {
            step.dataset.active = stepIndex === 0 ? "true" : "false";
          });
        };
      });
    },
    { scope: root },
  );

  return (
    <section id="problem" ref={root} className="relative scroll-mt-24">
      <DualArch className="opacity-80" />
      <div data-story="pin" className="relative mx-auto w-full max-w-6xl px-5 py-20 sm:py-28 lg:flex lg:min-h-dvh lg:items-center lg:py-10">
        <div className="grid w-full items-center gap-10 lg:grid-cols-[0.86fr_1.14fr]">
          <div className="flex flex-col gap-5">
            <p className="text-sm font-semibold tracking-[0.16em] text-primary uppercase">The problem</p>
            <h2 className="text-4xl font-extrabold tracking-tight text-balance sm:text-5xl">
              Half a day, for a list that changed at the counter.
            </h2>
            <p className="max-w-xl text-lg leading-8 text-pretty text-muted-foreground">
              NADRA, LESCO, SNGPL, and Passport offices do not share one list. The branch in front of you can change it
              without updating the website.
            </p>
            <ol className="hidden flex-col gap-2 lg:flex">
              {problems.map((item, index) => (
                <li
                  key={item.id}
                  className="problem-step flex items-center gap-3 rounded-xl px-2 py-2"
                  data-active={index === 0 ? "true" : "false"}
                >
                  <span className="problem-index grid size-8 place-items-center rounded-full bg-card text-sm font-bold ring-1 ring-foreground/10">
                    {index + 1}
                  </span>
                  <span className="font-semibold">{item.office}</span>
                  <span className="text-sm text-muted-foreground">{item.place}</span>
                  <span className="ml-auto text-sm font-medium">{item.time}</span>
                </li>
              ))}
            </ol>
            <div className="hidden flex-col gap-2 lg:flex">
              <div className="h-1.5 overflow-hidden rounded-full bg-secondary">
                <div className="day-bar h-full w-full origin-left scale-x-[0.18] rounded-full bg-primary will-change-transform" />
              </div>
              <div className="flex justify-between text-xs font-medium text-muted-foreground">
                <span>9:40</span>
                <span>Half a day later</span>
                <span>2:30</span>
              </div>
            </div>
          </div>

          <div data-story="stage" className="relative hidden h-[420px]">
            {problems.map((item) => (
              <div key={item.id} className="problem-beat absolute inset-0 opacity-0 first:opacity-100">
                <StoryCard item={item} />
              </div>
            ))}
          </div>

          <div data-story="stack" className="flex flex-col gap-4">
            {problems.map((item) => (
              <div key={item.id} className="story-card">
                <StoryCard item={item} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
