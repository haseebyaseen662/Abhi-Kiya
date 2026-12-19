"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { sendChatMessage } from "@/lib/app-actions";
import type { BookingRecord, ChatMessage } from "@/lib/app-types";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

export function Inbox({ accountId, bookings, wide = false }: { accountId: string; bookings: BookingRecord[]; wide?: boolean }) {
  const threads = bookings.filter((booking) => booking.paymentState === "paid");
  const [openId, setOpenId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const firstThreadId = threads[0]?.id ?? null;
  const activeId = openId ?? (wide ? firstThreadId : null);
  const open = threads.find((booking) => booking.id === activeId) ?? null;

  useEffect(() => {
    if (!activeId) return;
    let active = true;
    const supabase = createClient();
    if (!supabase || !activeId) return;
    const client = supabase;
    const bookingId = activeId;

    async function load() {
      const { data } = await client
        .from("chat_messages")
        .select("id, booking_id, sender_id, body, created_at")
        .eq("booking_id", bookingId)
        .order("created_at", { ascending: true });
      if (!active || !data) return;
      setMessages(
        data.map((row) => ({
          id: row.id,
          bookingId: row.booking_id,
          senderId: row.sender_id,
          body: row.body,
          createdAt: row.created_at,
        })),
      );
    }

    void load();
    const timer = window.setInterval(() => void load(), 2000);
    let channel: ReturnType<typeof client.channel> | null = null;
    void client.auth.getSession().then(async ({ data }) => {
      if (!active) return;
      if (data.session?.access_token) await client.realtime.setAuth(data.session.access_token);
      channel = client
        .channel(`booking-${bookingId}`)
        .on(
          "postgres_changes",
          { event: "INSERT", schema: "public", table: "chat_messages", filter: `booking_id=eq.${bookingId}` },
          () => {
            void load();
          },
        )
        .subscribe();
    });
    return () => {
      active = false;
      window.clearInterval(timer);
      if (channel) void client.removeChannel(channel);
    };
  }, [activeId]);

  async function send() {
    if (!open) return;
    const result = await sendChatMessage(open.id, draft);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setDraft("");
    setError(null);
    const supabase = createClient();
    if (!supabase) return;
    const { data } = await supabase
      .from("chat_messages")
      .select("id, booking_id, sender_id, body, created_at")
      .eq("booking_id", open.id)
      .order("created_at", { ascending: true });
    if (data) {
      setMessages(
        data.map((row) => ({
          id: row.id,
          bookingId: row.booking_id,
          senderId: row.sender_id,
          body: row.body,
          createdAt: row.created_at,
        })),
      );
    }
  }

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
                  "w-full rounded-2xl bg-card p-4 text-left ring-1 ring-foreground/10",
                  wide && activeId === booking.id && "ring-2 ring-primary",
                )}
              >
                <span className="block font-semibold">{booking.guideName}</span>
                <span className="text-sm text-muted-foreground">{booking.branch} · {booking.serviceName}</span>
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
      <h2 className="text-xl font-semibold">{open.guideName}</h2>
      <p className="text-sm text-muted-foreground">{open.branch} · {open.serviceName}</p>
      <ul className={cn("flex flex-col gap-2", wide && "min-h-0 flex-1 overflow-y-auto pr-1")}>
        {messages.map((message) => (
          <li
            key={message.id}
            className={cn(
              "max-w-[85%] rounded-2xl px-3 py-2 text-sm leading-5",
              message.senderId === accountId ? "self-end bg-foreground text-background" : "bg-secondary text-foreground",
            )}
          >
            {message.body}
          </li>
        ))}
      </ul>
      <form
        className="flex items-center gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          void send();
        }}
      >
        <Input value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Ask about the counter" className="h-11 bg-card text-base" />
        <Button type="submit" variant="ink" size="lg">
          Send
        </Button>
      </form>
      {error ? <p className="text-sm text-muted-foreground">{error}</p> : null}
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
            <div className="min-h-0 overflow-y-auto px-0.5 pt-0.5 pr-1">{threadList}</div>
            <div className="flex min-h-0 flex-col rounded-2xl bg-card p-5 ring-1 ring-foreground/10">{conversation}</div>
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
      </div>
    );
  }

  return conversation;
}
