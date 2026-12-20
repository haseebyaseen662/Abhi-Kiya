"use client";

import { useActionState } from "react";
import Link from "next/link";

import { AbhiKiyaLogo } from "@/components/brand/abhi-kiya-logo";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { loginAccount } from "@/lib/auth-actions";
import { initialAuthState } from "@/lib/auth-state";
import { demoAccounts } from "@/lib/demo-accounts";

function DemoSignIn({
  account,
  label,
  variant,
}: {
  account: { email: string; password: string };
  label: string;
  variant: "ink" | "outline";
}) {
  const [state, action, pending] = useActionState(loginAccount, initialAuthState);
  return (
    <form action={action} className="flex flex-col gap-2">
      <input type="hidden" name="email" value={account.email} />
      <input type="hidden" name="password" value={account.password} />
      <Button type="submit" variant={variant} size="xl" className="w-full" disabled={pending}>
        {pending ? "Signing in…" : label}
      </Button>
      {state.error ? <FieldError>{state.error}</FieldError> : null}
    </form>
  );
}

export function LoginForm() {
  const [state, action, pending] = useActionState(loginAccount, initialAuthState);
  const invalid = Boolean(state.error);

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-8 px-5 py-14 sm:py-20">
      <div className="flex flex-col items-start gap-4">
        <AbhiKiyaLogo size="nav" />
        <h1 className="text-4xl font-extrabold tracking-tight text-balance">Log in</h1>
        <p className="text-lg leading-8 text-pretty text-muted-foreground">
          Open your seeker or guide account and continue in the app.
        </p>
      </div>

      <form action={action} className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10 sm:p-6">
        <FieldGroup>
          <Field data-invalid={invalid || undefined}>
            <FieldLabel htmlFor="email">Email</FieldLabel>
            <Input id="email" name="email" type="email" autoComplete="email" aria-invalid={invalid || undefined} required />
          </Field>
          <Field data-invalid={invalid || undefined}>
            <FieldLabel htmlFor="password">Password</FieldLabel>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              minLength={8}
              aria-invalid={invalid || undefined}
              required
            />
          </Field>
          {state.error ? <FieldError>{state.error}</FieldError> : null}
          <Button type="submit" variant="ink" size="xl" disabled={pending}>
            {pending ? "Logging in…" : "Log in"}
          </Button>
          <p className="text-sm text-muted-foreground">
            New here?{" "}
            <Link href="/register" className="font-semibold text-foreground">
              Create an account
            </Link>
          </p>
        </FieldGroup>
      </form>

      <div className="flex flex-col gap-3 rounded-2xl bg-card p-5 ring-1 ring-foreground/10 sm:p-6">
        <p className="text-sm font-semibold tracking-[0.14em] text-primary uppercase">Judge demo</p>
        <p className="text-sm leading-6 text-muted-foreground">
          These are fictional accounts. Sign in with one to open that side of the app. After login, one account can add a guide profile and switch views.
        </p>
        <div className="grid gap-2 sm:grid-cols-2">
          <DemoSignIn account={demoAccounts.seeker} label="Continue as Seeker" variant="ink" />
          <DemoSignIn account={demoAccounts.guide} label="Continue as Guide" variant="outline" />
        </div>
      </div>
    </div>
  );
}
