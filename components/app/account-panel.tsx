"use client";

import Link from "next/link";
import { HelpCircle, LogOut, Mail, Scale, Shield } from "lucide-react";

import { RoleSwitch } from "@/components/app/role-switch";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import type { AccountProfile } from "@/lib/account";
import { signOut } from "@/lib/auth-actions";
import { site } from "@/lib/site";
import { initials } from "@/lib/time";
import { cn } from "@/lib/utils";

export function AccountPanel({ account, wide = false }: { account: AccountProfile | null; wide?: boolean }) {
  const view = account?.role === "guide" ? "Guide view" : account?.role === "seeker" ? "Seeker view" : null;
  const profile = (
    <div className="account-hero flex items-center gap-4 rounded-[1.6rem] bg-foreground p-5 text-background shadow-[0_22px_40px_-28px_rgba(20,21,24,0.7)]">
      <Avatar size="lg">
        <AvatarFallback className="bg-primary text-primary-foreground">{account ? initials(account.displayName) : "G"}</AvatarFallback>
      </Avatar>
      <div className="min-w-0">
        <p className="text-xl font-bold">{account ? account.displayName : "Guest"}</p>
        <p className="text-sm text-background/75">
          {account ? `${view} · ${account.city}` : site.city}
        </p>
        {account?.centerLabel ? <p className="text-sm text-background/75">{account.centerLabel}</p> : null}
      </div>
    </div>
  );

  const details = account ? (
    <section className="rounded-[1.6rem] bg-card p-4 ring-1 ring-foreground/10">
      <h3 className="mb-3 text-sm font-semibold tracking-[0.12em] text-primary uppercase">Profile details</h3>
      <dl className="grid gap-3 text-sm">
        <div className="flex justify-between gap-3">
          <dt className="text-muted-foreground">Name</dt>
          <dd className="font-medium">{account.displayName}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-muted-foreground">City</dt>
          <dd className="font-medium">{account.city}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-muted-foreground">Phone</dt>
          <dd className="font-medium">{account.phone || "Not added"}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-muted-foreground">Guide profile</dt>
          <dd className="font-medium">{account.guideEnabled ? "Added" : "Not added yet"}</dd>
        </div>
      </dl>
    </section>
  ) : null;

  const help = (
    <section className="rounded-[1.6rem] bg-card p-4 ring-1 ring-foreground/10">
      <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold">
        <HelpCircle className="size-4 text-primary" />
        Help
      </h3>
      <p className="mb-3 text-sm leading-6 text-muted-foreground">
        A booking is Rs 50. Rs 40 goes to the guide, Rs 10 is the platform fee, and Rs 25 comes back if a checklist issue is confirmed.
      </p>
      <div className="flex flex-col gap-2 text-sm font-medium">
        <a href={`mailto:${site.email}`} className="inline-flex items-center gap-2 rounded-xl bg-secondary px-3 py-2">
          <Mail className="size-4" />
          {site.email}
        </a>
        <a href={`mailto:${site.disputesEmail}`} className="inline-flex items-center gap-2 rounded-xl bg-secondary px-3 py-2">
          <Mail className="size-4" />
          {site.disputesEmail}
        </a>
      </div>
    </section>
  );

  const legal = (
    <nav className="rounded-[1.6rem] bg-card p-2 ring-1 ring-foreground/10" aria-label="Legal">
      <p className="px-3 pt-2 pb-1 text-sm font-semibold">Legal</p>
      <Link href="/privacy" className="flex items-center gap-2 rounded-xl px-3 py-3 text-sm font-medium hover:bg-secondary">
        <Shield className="size-4 text-primary" />
        Privacy
      </Link>
      <Link href="/refund-policy" className="flex items-center gap-2 rounded-xl px-3 py-3 text-sm font-medium hover:bg-secondary">
        <Scale className="size-4 text-primary" />
        Refund policy
      </Link>
      <Link href="/terms" className="flex items-center gap-2 rounded-xl px-3 py-3 text-sm font-medium hover:bg-secondary">
        <Scale className="size-4 text-primary" />
        Terms
      </Link>
      <Link href="/" className="flex items-center gap-2 rounded-xl px-3 py-3 text-sm font-medium hover:bg-secondary">
        Back to website
      </Link>
    </nav>
  );

  const actions = account ? (
    <div className="flex flex-col gap-3">
      <RoleSwitch account={account} />
      <form action={signOut}>
        <Button type="submit" variant="outline" className="h-12 w-full">
          <LogOut className="size-4" />
          Log out
        </Button>
      </form>
    </div>
  ) : (
    <div className="flex flex-col gap-2">
      <Link href="/login" className="rounded-xl bg-card px-4 py-3 text-sm font-medium ring-1 ring-foreground/10">
        Log in
      </Link>
      <Link href="/register" className="rounded-xl bg-card px-4 py-3 text-sm font-medium ring-1 ring-foreground/10">
        Register
      </Link>
    </div>
  );

  return (
    <div className={cn("flex flex-col gap-4", wide && "gap-5")} data-account-role={account?.role ?? "guest"}>
      <h2 className={cn("font-semibold tracking-tight", wide ? "text-4xl" : "text-[1.7rem]")}>My account</h2>
      {wide ? (
        <div className="grid items-start gap-5 lg:grid-cols-2">
          <div className="flex flex-col gap-4">
            {profile}
            {details}
            {actions}
          </div>
          <div className="flex flex-col gap-4">
            {help}
            {legal}
          </div>
        </div>
      ) : (
        <>
          {profile}
          {details}
          {help}
          {legal}
          {actions}
        </>
      )}
    </div>
  );
}
