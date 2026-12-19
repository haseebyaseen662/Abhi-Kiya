"use client";

import Link from "next/link";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import type { AccountProfile } from "@/lib/account";
import { signOut } from "@/lib/auth-actions";
import { site } from "@/lib/site";
import { initials } from "@/lib/time";
import { cn } from "@/lib/utils";

export function AccountPanel({ account, wide = false }: { account: AccountProfile | null; wide?: boolean }) {
  const role = account?.role === "guide" ? "Guide" : account?.role === "seeker" ? "Seeker" : null;
  const profile = (
    <div className="flex items-center gap-3 rounded-2xl bg-card p-4 ring-1 ring-foreground/10">
      <Avatar size="lg">
        <AvatarFallback>{account ? initials(account.displayName) : "G"}</AvatarFallback>
      </Avatar>
      <div>
        <p className="font-semibold">{account ? account.displayName : "Guest"}</p>
        <p className="text-sm text-muted-foreground">
          {account ? `${role} · ${account.city}` : site.city}
        </p>
        {account?.centerLabel ? <p className="text-sm text-muted-foreground">{account.centerLabel}</p> : null}
        {account?.phone ? <p className="text-sm text-muted-foreground">{account.phone}</p> : null}
      </div>
    </div>
  );
  const actions = account ? (
    <form action={signOut}>
      <Button type="submit" variant="outline" className="h-11 w-full">
        Log out
      </Button>
    </form>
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
  const help = (
    <section className="flex flex-col gap-2 rounded-2xl bg-card p-4 text-sm leading-6 ring-1 ring-foreground/10">
      <h3 className="font-semibold">Help</h3>
      <p>A booking is Rs 50. Rs 40 goes to the guide, Rs 10 is the platform fee, and Rs 25 comes back if a checklist issue is confirmed.</p>
      <a href={`mailto:${site.email}`}>{site.email}</a>
      <a href={`mailto:${site.disputesEmail}`}>{site.disputesEmail}</a>
    </section>
  );
  const links = (
    <nav className="flex flex-col gap-2 text-sm font-medium" aria-label="Account">
      <Link href="/" className="rounded-xl bg-card px-4 py-3 ring-1 ring-foreground/10">← Back to Website</Link>
      <Link href="/privacy" className="rounded-xl bg-card px-4 py-3 ring-1 ring-foreground/10">Privacy</Link>
      <Link href="/refund-policy" className="rounded-xl bg-card px-4 py-3 ring-1 ring-foreground/10">Refund policy</Link>
      <Link href="/terms" className="rounded-xl bg-card px-4 py-3 ring-1 ring-foreground/10">Terms</Link>
    </nav>
  );

  return (
    <div className={cn("flex flex-col gap-4", wide && "gap-6")} data-account-role={account?.role ?? "guest"}>
      <h2 className={cn("font-semibold tracking-tight", wide ? "text-4xl" : "text-[1.7rem]")}>Account</h2>
      {wide ? (
        <div className="grid items-start gap-6 lg:grid-cols-2">
          <div className="flex flex-col gap-4">
            {profile}
            {actions}
            {help}
          </div>
          {links}
        </div>
      ) : (
        <>
          {profile}
          {actions}
          {help}
          {links}
        </>
      )}
    </div>
  );
}
