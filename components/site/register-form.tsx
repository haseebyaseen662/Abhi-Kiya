"use client";

import { useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { AbhiKiyaLogo } from "@/components/brand/abhi-kiya-logo";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const centers = ["NADRA", "LESCO", "SNGPL", "Passport", "Excise"] as const;
type Role = "seeker" | "guide";

export function RegisterForm() {
  const router = useRouter();
  const params = useSearchParams();
  const role: Role = params.get("role") === "guide" ? "guide" : "seeker";
  const [invalid, setInvalid] = useState(false);
  const [done, setDone] = useState(false);
  const [name, setName] = useState("");

  function choose(next: Role) {
    setDone(false);
    setInvalid(false);
    router.replace(next === "guide" ? "/register?role=guide" : "/register?role=seeker", { scroll: false });
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const fullName = String(data.get("name") ?? "").trim();
    const contact = String(data.get("contact") ?? "").trim();
    const password = String(data.get("password") ?? "");
    const center = String(data.get("center") ?? "");
    const city = String(data.get("city") ?? "").trim();
    const contactOk = contact.includes("@") ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact) : contact.replace(/\D/g, "").length >= 10;
    const guideOk = role === "seeker" || (centers.includes(center as (typeof centers)[number]) && city.length > 1);

    if (fullName.length < 2 || !contactOk || password.length < 8 || !guideOk) {
      setInvalid(true);
      setDone(false);
      return;
    }

    setName(fullName);
    setInvalid(false);
    setDone(true);
  }

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-8 px-5 py-14 sm:py-20">
      <div className="flex flex-col items-start gap-4">
        <AbhiKiyaLogo size="nav" />
        <h1 className="text-4xl font-extrabold tracking-tight text-balance">Create your account</h1>
        <p className="text-lg leading-8 text-pretty text-muted-foreground">
          {role === "guide"
            ? "Share the checklist from a visit you just made and earn Rs 40 when a seeker unlocks it."
            : "Get a verified checklist and live chat before you leave for the branch."}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2 rounded-2xl bg-secondary p-1" role="tablist" aria-label="Account type">
        {(
          [
            ["seeker", "Seeker"],
            ["guide", "Guide"],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={role === value}
            onClick={() => choose(value)}
            className={cn(
              "h-11 rounded-xl text-sm font-semibold",
              role === value ? "bg-foreground text-background" : "text-foreground/70",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {done ? (
        <div className="flex flex-col gap-3 rounded-2xl bg-card p-6 ring-1 ring-foreground/10" role="status">
          <p className="text-sm font-semibold tracking-[0.14em] text-primary uppercase">
            {role === "guide" ? "Guide" : "Seeker"}
          </p>
          <h2 className="text-2xl font-extrabold tracking-tight">You are on the list, {name}.</h2>
          <p className="text-sm leading-6 text-muted-foreground">
            This preview does not create an account or store your password. When sign-up opens, the same details will
            create your {role === "guide" ? "guide" : "seeker"} profile.
          </p>
        </div>
      ) : (
        <form onSubmit={onSubmit} noValidate className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10 sm:p-6">
          <FieldGroup>
            <Field data-invalid={invalid || undefined}>
              <FieldLabel htmlFor="name">Full name</FieldLabel>
              <Input id="name" name="name" autoComplete="name" aria-invalid={invalid || undefined} required />
            </Field>
            <Field data-invalid={invalid || undefined}>
              <FieldLabel htmlFor="contact">Phone or email</FieldLabel>
              <Input id="contact" name="contact" autoComplete="email" aria-invalid={invalid || undefined} required />
            </Field>
            <Field data-invalid={invalid || undefined}>
              <FieldLabel htmlFor="password">Password</FieldLabel>
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete="new-password"
                aria-invalid={invalid || undefined}
                required
              />
            </Field>
            {role === "guide" ? (
              <>
                <Field data-invalid={invalid || undefined}>
                  <FieldLabel htmlFor="center">Service center visited</FieldLabel>
                  <select
                    id="center"
                    name="center"
                    defaultValue=""
                    aria-invalid={invalid || undefined}
                    className="h-11 w-full rounded-lg border border-input bg-transparent px-2.5 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                    required
                  >
                    <option value="" disabled>
                      Choose a center
                    </option>
                    {centers.map((center) => (
                      <option key={center} value={center}>
                        {center}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field data-invalid={invalid || undefined}>
                  <FieldLabel htmlFor="city">City</FieldLabel>
                  <Input id="city" name="city" autoComplete="address-level2" placeholder="Lahore" aria-invalid={invalid || undefined} required />
                </Field>
              </>
            ) : null}
            {invalid ? <FieldError>Check your name, a phone number or email, and a password of at least 8 characters.</FieldError> : null}
            <Button type="submit" variant="ink" size="xl">
              {role === "guide" ? "Earn as a Guide" : "Register as a Seeker"}
            </Button>
          </FieldGroup>
        </form>
      )}
    </div>
  );
}
