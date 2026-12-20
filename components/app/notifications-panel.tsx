"use client";

import { Bell, CheckCircle2, MessageCircle, ShieldCheck, Wallet, X } from "lucide-react";

import type { AppNotification } from "@/lib/app-types";
import { visitedLabel } from "@/lib/time";
import { cn } from "@/lib/utils";

function iconFor(title: string) {
  const text = title.toLowerCase();
  if (text.includes("chat") || text.includes("message")) return MessageCircle;
  if (text.includes("withdraw")) return Wallet;
  if (text.includes("claim") || text.includes("protection")) return ShieldCheck;
  if (text.includes("unlock") || text.includes("booking") || text.includes("checklist")) return CheckCircle2;
  return Bell;
}

export function NotificationsPanel({
  notifications,
  onClose,
  wide = false,
}: {
  notifications: AppNotification[];
  onClose: () => void;
  wide?: boolean;
}) {
  return (
    <div
      role="dialog"
      aria-label="Notifications"
      className={cn(
        "notify-panel absolute z-40 overflow-hidden rounded-[1.6rem] bg-card shadow-[0_24px_50px_-28px_rgba(20,21,24,0.55)] ring-1 ring-foreground/10",
        wide ? "top-16 right-8 w-[min(24rem,calc(100%-4rem))]" : "top-16 right-4 w-[min(20rem,calc(100%-2rem))]",
      )}
    >
      <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
        <div>
          <p className="text-sm font-bold">Notifications</p>
          <p className="text-xs text-muted-foreground">{notifications.length === 0 ? "You are all caught up" : `${notifications.length} recent`}</p>
        </div>
        <button type="button" onClick={onClose} aria-label="Close" className="grid size-8 place-items-center rounded-full bg-secondary">
          <X strokeWidth={2} className="size-4" />
        </button>
      </div>
      {notifications.length === 0 ? (
        <div className="flex flex-col items-center gap-3 px-5 py-8 text-center">
          <span className="grid size-12 place-items-center rounded-full bg-secondary text-primary">
            <Bell className="size-5" strokeWidth={2} />
          </span>
          <p className="text-sm font-semibold">No notifications yet</p>
          <p className="text-sm leading-6 text-muted-foreground">Booking updates, chat replies, and checklist news will land here.</p>
        </div>
      ) : (
        <ul className="flex max-h-[min(28rem,calc(100dvh-9rem))] flex-col gap-2 overflow-y-auto p-3">
          {notifications.map((item) => {
            const Icon = iconFor(item.title);
            const unread = !item.readAt;
            return (
              <li
                key={item.id}
                className={cn(
                  "flex gap-3 rounded-2xl px-3 py-3",
                  unread ? "bg-secondary" : "bg-background",
                )}
              >
                <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-full bg-card text-primary ring-1 ring-foreground/10">
                  <Icon className="size-4" strokeWidth={2} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold">{item.title}</p>
                    {unread ? <span className="mt-1 size-2 shrink-0 rounded-full bg-primary" aria-label="Unread" /> : null}
                  </div>
                  <p className="text-sm leading-5 text-muted-foreground">{item.body}</p>
                  <p className="mt-1 text-[11px] font-medium text-muted-foreground">{visitedLabel(item.createdAt)}</p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
