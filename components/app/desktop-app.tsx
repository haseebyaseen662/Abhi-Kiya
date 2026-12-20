"use client";

import { useState } from "react";
import Link from "next/link";
import { Bell } from "lucide-react";

import { AbhiKiyaLogo } from "@/components/brand/abhi-kiya-logo";
import { AccountPanel } from "@/components/app/account-panel";
import { appTabs, type AppTabId } from "@/components/app/app-tabs";
import { GuideHome } from "@/components/app/guide-flow";
import { Inbox } from "@/components/app/inbox";
import { NotificationsPanel } from "@/components/app/notifications-panel";
import { RoleSwitch } from "@/components/app/role-switch";
import { BookingPanel, GuideSheet, SeekerHome } from "@/components/app/seeker-flow";
import { markNotificationsRead } from "@/lib/app-actions";
import type { AppSnapshot, PublicVisit } from "@/lib/app-types";
import { toOfficeChips } from "@/lib/catalog";
import { cn } from "@/lib/utils";

export function DesktopApp({
  snapshot,
  initialTab,
  initialBookingId,
}: {
  snapshot: AppSnapshot;
  initialTab?: AppTabId;
  initialBookingId?: string | null;
}) {
  const [tab, setTab] = useState<AppTabId>(initialTab ?? "home");
  const [bellOpen, setBellOpen] = useState(false);
  const [selected, setSelected] = useState<PublicVisit | null>(null);
  const chips = toOfficeChips(snapshot.centers);
  const unread = snapshot.notifications.some((item) => !item.readAt);
  const guide = snapshot.account?.role === "guide";
  const paidVisitIds = new Set(snapshot.bookings.filter((booking) => booking.paymentState === "paid").map((booking) => booking.visitId));
  const pendingVisitIds = new Set(
    snapshot.bookings.filter((booking) => booking.paymentState !== "paid").map((booking) => booking.visitId),
  );
  const splitTab = tab === "bookings" || tab === "messages";

  return (
    <div className="relative flex h-dvh min-h-0 bg-background text-foreground">
      <aside className="flex w-64 shrink-0 flex-col border-r border-border bg-secondary">
        <div className="px-5 pt-6 pb-4">
          <Link href="/" aria-label="Abhi Kiya, back to website" className="inline-flex rounded-md">
            <AbhiKiyaLogo size="app" />
          </Link>
        </div>
        <nav aria-label="App" className="flex flex-1 flex-col gap-1 px-3">
          {appTabs.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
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
                className={cn(
                  "flex items-center gap-3 rounded-2xl px-3 py-3 text-left text-sm font-medium",
                  active ? "bg-foreground text-background" : "text-foreground/80 hover:bg-background/70 hover:text-foreground",
                )}
              >
                <Icon strokeWidth={2} className={cn("size-5", active ? "text-primary" : "text-foreground/70")} />
                {item.label}
              </button>
            );
          })}
        </nav>
        <div className="flex flex-col gap-3 px-5 py-5">
          <RoleSwitch account={snapshot.account} />
        </div>
      </aside>
      <div className="relative flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-end gap-3 px-8 pt-5 pb-2">
          <button
            type="button"
            aria-label={unread ? "Notifications, new" : "Notifications"}
            aria-expanded={bellOpen}
            onClick={() => {
              setBellOpen((open) => {
                if (open && unread) void markNotificationsRead();
                return !open;
              });
            }}
            className="relative grid size-11 place-items-center rounded-full border-2 border-foreground/80 bg-card text-foreground"
          >
            <Bell strokeWidth={2} className="size-5" />
            {unread ? <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-primary" /> : null}
          </button>
        </header>
        <div className={cn("min-h-0 flex-1 px-8 pb-8", splitTab ? "overflow-hidden" : "overflow-y-auto")}>
          {tab === "home" && guide && snapshot.account ? (
            <GuideHome
              wide
              account={snapshot.account}
              centers={snapshot.centers}
              visits={snapshot.ownVisits}
              earnings={snapshot.earnings}
            />
          ) : null}
          {tab === "home" && !guide ? (
            <SeekerHome wide heading="h1" chips={chips} centers={snapshot.centers} visits={snapshot.visits} onOpen={setSelected} />
          ) : null}
          {tab === "bookings" ? (
            <BookingPanel wide bookings={snapshot.bookings} accountId={snapshot.account?.id ?? ""} initialBookingId={initialBookingId} />
          ) : null}
          {tab === "messages" ? (
            snapshot.account ? (
              <Inbox wide accountId={snapshot.account.id} bookings={snapshot.bookings} initialBookingId={initialBookingId} />
            ) : (
              <p className="rounded-2xl bg-secondary px-4 py-5 text-sm">Log in to open messages.</p>
            )
          ) : null}
          {tab === "account" ? <AccountPanel wide account={snapshot.account} /> : null}
        </div>
        {bellOpen ? (
          <div className="absolute inset-0 z-30">
            <button
              type="button"
              className="absolute inset-0"
              aria-label="Close notifications"
              onClick={() => {
                setBellOpen(false);
                if (unread) void markNotificationsRead();
              }}
            />
            <NotificationsPanel
              wide
              notifications={snapshot.notifications}
              onClose={() => {
                setBellOpen(false);
                if (unread) void markNotificationsRead();
              }}
            />
          </div>
        ) : null}
        {selected && !guide ? (
          <GuideSheet
            wide
            visit={selected}
            paid={paidVisitIds.has(selected.id)}
            pending={pendingVisitIds.has(selected.id)}
            account={snapshot.account}
            onClose={() => setSelected(null)}
          />
        ) : null}
      </div>
    </div>
  );
}
