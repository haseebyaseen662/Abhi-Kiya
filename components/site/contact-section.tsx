"use client";

import { useRef, useState, type FormEvent } from "react";
import { Mail, MapPin } from "lucide-react";
import { toast } from "sonner";

import { SectionHeading } from "@/components/site/section-heading";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { gsap, useGSAP } from "@/lib/gsap";
import { site } from "@/lib/site";

export function ContactSection() {
  const root = useRef<HTMLElement>(null);
  const [invalid, setInvalid] = useState(false);
  const [sent, setSent] = useState(false);

  useGSAP(
    () => {
      const motion = gsap.matchMedia();
      motion.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".contact-panel", {
          y: 20,
          duration: 0.7,
          ease: "power2.out",
          immediateRender: false,
          scrollTrigger: {
            trigger: ".contact-panel",
            start: "top 85%",
            toggleActions: "play none none none",
          },
        });
      });
    },
    { scope: root },
  );

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    if (!name || !emailOk || message.length < 8) {
      setInvalid(true);
      setSent(false);
      return;
    }

    const href = `mailto:${site.email}?subject=${encodeURIComponent(`Abhi Kiya — ${name}`)}&body=${encodeURIComponent(`${message}\n\n${name}\n${email}`)}`;
    window.location.href = href;
    setInvalid(false);
    setSent(true);
    toast.success(`Email draft opened for ${site.email}`);
  }

  return (
    <section id="contact" ref={root} className="relative scroll-mt-24 py-20 sm:py-28">
      <div className="relative mx-auto flex w-full max-w-6xl flex-col gap-12 px-5">
        <SectionHeading eyebrow="Contact" title="Write to us from Lahore.">
          General questions go to {site.email}. Refund claims and disputes go to {site.disputesEmail}.
        </SectionHeading>
        <div className="contact-panel grid gap-6 rounded-3xl bg-card p-5 ring-1 ring-foreground/10 sm:p-8 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="flex flex-col gap-5">
            <div className="flex items-start gap-3">
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-secondary">
                <MapPin strokeWidth={2} className="size-5" />
              </span>
              <div>
                <p className="font-bold">{site.company}</p>
                <p className="text-sm text-muted-foreground">{site.city}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-secondary">
                <Mail strokeWidth={2} className="size-5" />
              </span>
              <div className="flex flex-col gap-3">
                <div>
                  <p className="font-bold">General and support</p>
                  <a className="text-sm text-primary underline-offset-4 hover:underline" href={`mailto:${site.email}`}>
                    {site.email}
                  </a>
                </div>
                <div>
                  <p className="font-bold">Disputes and refund claims</p>
                  <a className="text-sm text-primary underline-offset-4 hover:underline" href={`mailto:${site.disputesEmail}`}>
                    {site.disputesEmail}
                  </a>
                </div>
              </div>
            </div>
            <p className="text-sm leading-6 text-muted-foreground">
              For seekers and guides. This form opens your email app. It does not store a copy on a server.
            </p>
          </div>
          <form onSubmit={onSubmit} noValidate>
            <FieldGroup>
              <Field data-invalid={invalid || undefined}>
                <FieldLabel htmlFor="name">Name</FieldLabel>
                <Input id="name" name="name" autoComplete="name" aria-invalid={invalid || undefined} required />
              </Field>
              <Field data-invalid={invalid || undefined}>
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <Input id="email" name="email" type="email" autoComplete="email" aria-invalid={invalid || undefined} required />
              </Field>
              <Field data-invalid={invalid || undefined}>
                <FieldLabel htmlFor="message">Message</FieldLabel>
                <Textarea id="message" name="message" className="min-h-32" aria-invalid={invalid || undefined} required />
                {invalid ? <FieldError>Add your name, a real email, and a short message.</FieldError> : null}
              </Field>
              <Button type="submit" variant="ink" size="xl">
                Email support
              </Button>
              {sent ? (
                <p className="text-sm text-muted-foreground" role="status">
                  Your email app should open a draft to {site.email}. If it does not, write to us directly. We reply
                  from Lahore.
                </p>
              ) : null}
            </FieldGroup>
          </form>
        </div>
      </div>
    </section>
  );
}
