"use client";

import { useState } from "react";
import Link from "next/link";
import { Bell, CalendarDays, House, MessageCircle, User, X } from "lucide-react";

import { AbhiKiyaLogo } from "@/components/brand/abhi-kiya-logo";
import { AccountPanel } from "@/components/app/account-panel";
import { GuideHome } from "@/components/app/guide-flow";
import { Inbox } from "@/components/app/inbox";
import { BookingPanel, GuideSheet, SeekerHome } from "@/components/app/seeker-flow";
import { markNotificationsRead } from "@/lib/app-actions";
import type { AppSnapshot, PublicVisit } from "@/lib/app-types";
import { toOfficeChips } from "@/lib/catalog";
import { cn } from "@/lib/utils";

const tabs = [
  { id: "home", label: "Home", icon: House },
  { id: "bookings", label: "Bookings", icon: CalendarDays },
  { id: "messages", label: "Messages", icon: MessageCircle },
  { id: "account", label: "Account", icon: User },
] as const;

type TabId = (typeof tabs)[number]["id"];

export function MobileApp({ heading = "h1", snapshot }: { heading?: "h1" | "p"; snapshot: AppSnapshot }) {
  const Heading = heading;
  const [tab, setTab] = useState<TabId>("home");
  const [bellOpen, setBellOpen] = useState(false);
  const [selected, setSelected] = useState<PublicVisit | null>(null);
  const chips = toOfficeChips(snapshot.centers);
  const unread = snapshot.notifications.some((item) => !item.readAt);
  const guide = snapshot.account?.role === "guide";
  const paidVisitIds = new Set(snapshot.bookings.filter((booking) => booking.paymentState === "paid").map((booking) => booking.visitId));
  const pendingVisitIds = new Set(
    snapshot.bookings.filter((booking) => booking.paymentState !== "paid").map((booking) => booking.visitId),
  );

  return (
    <div className="relative flex h-full min-h-0 flex-col bg-background text-foreground">
      <header className="relative z-20 flex items-center justify-between gap-3 px-4 pt-3 pb-2">
        <Link href="/" aria-label="Abhi Kiya, back to website" className="shrink-0 rounded-md">
          <AbhiKiyaLogo size="app" />
        </Link>
        <button
          type="button"
          aria-label={unread ? "Notifications, new" : "Notifications"}
          aria-expanded={bellOpen}
          onClick={() => {
            setBellOpen((open) => !open);
            if (unread) void markNotificationsRead();
          }}
          className="relative grid size-11 place-items-center rounded-full border-2 border-foreground/80 bg-card text-foreground"
        >
          <Bell strokeWidth={2} className="size-5" />
          {unread ? <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-primary" /> : null}
        </button>
      </header>
      <div className="phone-scroll relative z-10 min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-2 pb-4">
        {tab === "home" && guide && snapshot.account ? (
          <GuideHome account={snapshot.account} centers={snapshot.centers} visits={snapshot.ownVisits} earnings={snapshot.earnings} />
        ) : null}
        {tab === "home" && !guide ? (
          <SeekerHome heading={Heading} chips={chips} centers={snapshot.centers} visits={snapshot.visits} onOpen={setSelected} />
        ) : null}
        {tab === "bookings" ? <BookingPanel bookings={snapshot.bookings} /> : null}
        {tab === "messages" ? (
          snapshot.account ? (
            <Inbox accountId={snapshot.account.id} bookings={snapshot.bookings} />
          ) : (
            <p className="rounded-2xl bg-secondary px-4 py-5 text-sm">Log in to open messages.</p>
          )
        ) : null}
        {tab === "account" ? <AccountPanel account={snapshot.account} /> : null}
      </div>
      <div className="relative z-20">
        <p className="bg-secondary py-2.5 text-center text-[13px] font-semibold text-primary">Rs 25 refund protection on every booking</p>
        <div className="px-3 pt-2 pb-3">
          <nav aria-label="App" className="grid grid-cols-4 rounded-[1.6rem] bg-foreground px-1 py-1.5 text-background">
            {tabs.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              const label = item.label;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={active ? "page" : undefined}
                  onClick={() => {
                    setTab(item.id);
                    setBellOpen(false);
                    if (item.id === "home" && guide) setSelected(null);
                  }}
                  className={cn("flex flex-col items-center gap-1 rounded-2xl py-2 text-[11px] font-medium", active ? "text-primary" : "text-background/70")}
                >
                  <Icon strokeWidth={2} className="size-5" />
                  {label}
                </button>
              );
            })}
          </nav>
        </div>
      </div>
      {bellOpen ? (
        <div className="absolute inset-0 z-30">
          <button type="button" className="absolute inset-0" aria-label="Close notifications" onClick={() => setBellOpen(false)} />
          <div role="dialog" aria-label="Notifications" className="absolute top-16 right-4 w-[min(18rem,calc(100%-2rem))] rounded-2xl bg-card p-3 shadow-[0_16px_40px_-24px_rgba(20,21,24,0.6)] ring-1 ring-foreground/10">
            {snapshot.notifications.length === 0 ? (
              <p className="text-sm text-muted-foreground">No notifications yet.</p>
            ) : (
              <ul className="flex flex-col gap-3">
                {snapshot.notifications.map((item) => (
                  <li key={item.id}>
                    <p className="text-sm font-semibold">{item.title}</p>
                    <p className="text-sm leading-5 text-muted-foreground">{item.body}</p>
                  </li>
                ))}
              </ul>
            )}
            <button type="button" onClick={() => setBellOpen(false)} aria-label="Close" className="mt-3 grid size-8 place-items-center rounded-full bg-secondary">
              <X strokeWidth={2} className="size-4" />
            </button>
          </div>
        </div>
      ) : null}
      {selected && !guide ? (
        <GuideSheet
          visit={selected}
          paid={paidVisitIds.has(selected.id)}
          pending={pendingVisitIds.has(selected.id)}
          account={snapshot.account}
          onClose={() => setSelected(null)}
        />
      ) : null}
    </div>
  );
}
