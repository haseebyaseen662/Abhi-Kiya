"use client";

import { useState } from "react";

import { ChatComposer, ChatMessages, ChatThread, useBookingChat } from "@/components/app/chat-thread";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import type { BookingRecord } from "@/lib/app-types";
import { initials } from "@/lib/time";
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
                  "depth-card flex w-full items-center gap-3 rounded-2xl bg-card p-4 text-left ring-1 ring-foreground/10",
                  wide && activeId === booking.id && "ring-2 ring-primary",
                )}
              >
                <Avatar>
                  <AvatarFallback>{initials(booking.guideName)}</AvatarFallback>
                </Avatar>
                <span className="min-w-0">
                  <span className="block font-semibold">{booking.guideName}</span>
                  <span className="text-sm text-muted-foreground">
                    {booking.office} · {booking.branch} · {booking.serviceName}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );

  if (wide) {
    const conversation = open ? (
      <div className="flex h-full min-h-0 flex-col gap-3">
        <div>
          <h2 className="text-xl font-semibold">{open.guideName}</h2>
          <p className="text-sm text-muted-foreground">
            {open.office} · {open.branch} · {open.serviceName}
          </p>
        </div>
        <ChatThread accountId={accountId} booking={open} wide />
      </div>
    ) : (
      <p className="rounded-2xl bg-secondary px-4 py-5 text-sm leading-6">Select a conversation to read messages.</p>
    );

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
      <div className="phone-scroll flex h-full min-h-0 flex-col gap-3 overflow-y-auto pb-2">
        <h2 className="text-[1.7rem] font-semibold tracking-tight">Messages</h2>
        {threadList}
      </div>
    );
  }

  return <MobileConversation accountId={accountId} booking={open} onBack={() => setOpenId(null)} />;
}

function MobileConversation({ accountId, booking, onBack }: { accountId: string; booking: BookingRecord; onBack: () => void }) {
  const chat = useBookingChat(booking.id);
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex shrink-0 items-center gap-3 border-b border-border pb-3">
        <button type="button" onClick={onBack} aria-label="Back to messages" className="grid size-9 place-items-center rounded-full bg-secondary text-sm font-semibold">
          ←
        </button>
        <Avatar>
          <AvatarFallback>{initials(booking.guideName)}</AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="truncate font-semibold">{booking.guideName}</p>
          <p className="truncate text-xs text-muted-foreground">
            {booking.office} · {booking.serviceName}
          </p>
        </div>
      </div>
      <div className="flex min-h-0 flex-1 flex-col py-3">
        <ChatMessages accountId={accountId} messages={chat.messages} scroll />
      </div>
      <ChatComposer booking={booking} {...chat} />
    </div>
  );
}
