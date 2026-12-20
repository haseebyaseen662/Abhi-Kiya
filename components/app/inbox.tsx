"use client";

import { useState } from "react";

import { ChatThread } from "@/components/app/chat-thread";
import type { BookingRecord } from "@/lib/app-types";
import { cn } from "@/lib/utils";

export function Inbox({
  accountId,
  bookings,
  wide = false,
  initialBookingId,
}: {
  accountId: string;
  bookings: BookingRecord[];
  wide?: boolean;
  initialBookingId?: string | null;
}) {
  const threads = bookings.filter((booking) => booking.paymentState === "paid");
  const [openId, setOpenId] = useState<string | null>(initialBookingId ?? null);
  const firstThreadId = threads[0]?.id ?? null;
  const activeId = openId ?? (wide ? firstThreadId : null);
  const open = threads.find((booking) => booking.id === activeId) ?? null;

  const threadList = (
    <>
      {threads.length === 0 ? (
        <p className="rounded-2xl bg-secondary px-4 py-5 text-sm leading-6">Chat opens after a Rs 50 booking is paid.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {threads.map((booking) => (
            <li key={booking.id}>
              <button
                type="button"
                onClick={() => setOpenId(booking.id)}
                className={cn(
                  "flex w-full flex-col gap-1 rounded-2xl bg-card p-4 text-left shadow-[0_10px_24px_-20px_rgba(20,21,24,0.45)] ring-1 ring-foreground/10",
                  wide && activeId === booking.id && "ring-2 ring-primary",
                )}
              >
                <span className="font-semibold">{booking.guideName}</span>
                <span className="text-sm text-muted-foreground">
                  {booking.office} · {booking.branch} · {booking.serviceName}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );

  const conversation = open ? (
    <div className={cn("flex flex-col gap-3", wide && "h-full min-h-0")}>
      {wide ? null : (
        <button type="button" onClick={() => setOpenId(null)} className="text-left text-sm font-medium">
          ← Messages
        </button>
      )}
      <div>
        <h2 className="text-xl font-semibold">{open.guideName}</h2>
        <p className="text-sm text-muted-foreground">
          {open.office} · {open.branch} · {open.serviceName}
        </p>
      </div>
      <ChatThread accountId={accountId} booking={open} wide={wide} />
    </div>
  ) : (
    <p className="rounded-2xl bg-secondary px-4 py-5 text-sm leading-6">Select a conversation to read messages.</p>
  );

  if (wide) {
    return (
      <div className="flex h-full min-h-0 flex-col gap-4">
        <h2 className="text-4xl font-semibold tracking-tight">Messages</h2>
        {threads.length === 0 ? (
          threadList
        ) : (
          <div className="grid min-h-0 flex-1 grid-cols-[minmax(16rem,22rem)_minmax(0,1fr)] gap-6">
            <div className="min-h-0 overflow-y-auto p-1">{threadList}</div>
            <div className="flex min-h-0 flex-col rounded-[1.6rem] bg-card p-5 shadow-[0_18px_40px_-28px_rgba(20,21,24,0.45)] ring-1 ring-foreground/10">{conversation}</div>
          </div>
        )}
      </div>
    );
  }

  if (!open) {
    return (
      <div className="flex flex-col gap-3">
        <h2 className="text-[1.7rem] font-semibold tracking-tight">Messages</h2>
        {threadList}
        {threads.length > 0 ? (
          <p className="rounded-2xl bg-secondary px-4 py-4 text-sm leading-6 text-muted-foreground">
            Open a conversation to ask about the counter or send the unlocked checklist.
          </p>
        ) : null}
      </div>
    );
  }

  return conversation;
}
