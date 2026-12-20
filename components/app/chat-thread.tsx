"use client";

import { useEffect, useState } from "react";
import { ClipboardList } from "lucide-react";

import { ChecklistCard } from "@/components/app/checklist-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { sendChatMessage, sendChecklistMessage } from "@/lib/app-actions";
import type { BookingRecord, ChatMessage } from "@/lib/app-types";
import { parseChecklistShare } from "@/lib/checklist-message";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

function mapRows(
  rows: {
    id: string;
    booking_id: string;
    sender_id: string;
    body: string;
    created_at: string;
    kind?: string | null;
    checklist_payload?: unknown;
  }[],
): ChatMessage[] {
  return rows.map((row) => {
    const checklist = parseChecklistShare(row.body, row.checklist_payload);
    return {
      id: row.id,
      bookingId: row.booking_id,
      senderId: row.sender_id,
      body: row.body,
      createdAt: row.created_at,
      kind: checklist ? "checklist" : "text",
      checklist,
    };
  });
}

export function ChatThread({
  accountId,
  booking,
  wide = false,
  compact = false,
}: {
  accountId: string;
  booking: BookingRecord;
  wide?: boolean;
  compact?: boolean;
}) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sendingChecklist, setSendingChecklist] = useState(false);

  useEffect(() => {
    let active = true;
    const supabase = createClient();
    if (!supabase) return;
    const client = supabase;
    const bookingId = booking.id;

    async function load() {
      const extended = await client
        .from("chat_messages")
        .select("id, booking_id, sender_id, body, created_at, kind, checklist_payload")
        .eq("booking_id", bookingId)
        .order("created_at", { ascending: true });
      const result = extended.error
        ? await client
            .from("chat_messages")
            .select("id, booking_id, sender_id, body, created_at")
            .eq("booking_id", bookingId)
            .order("created_at", { ascending: true })
        : extended;
      if (!active || !result.data) return;
      setMessages(mapRows(result.data));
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
  }, [booking.id]);

  async function refresh() {
    const supabase = createClient();
    if (!supabase) return;
    const extended = await supabase
      .from("chat_messages")
      .select("id, booking_id, sender_id, body, created_at, kind, checklist_payload")
      .eq("booking_id", booking.id)
      .order("created_at", { ascending: true });
    const result = extended.error
      ? await supabase
          .from("chat_messages")
          .select("id, booking_id, sender_id, body, created_at")
          .eq("booking_id", booking.id)
          .order("created_at", { ascending: true })
      : extended;
    if (result.data) setMessages(mapRows(result.data));
  }

  async function send() {
    const result = await sendChatMessage(booking.id, draft);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setDraft("");
    setError(null);
    await refresh();
  }

  async function sendChecklist() {
    setSendingChecklist(true);
    const result = await sendChecklistMessage(booking.id);
    setSendingChecklist(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setError(null);
    await refresh();
  }

  return (
    <div className={cn("flex flex-col gap-3", (wide || compact) && "h-full min-h-0")}>
      <ul className={cn("flex flex-col gap-2", (wide || compact) && "min-h-0 flex-1 overflow-y-auto pr-1")}>
        {messages.length === 0 ? (
          <li className="rounded-2xl bg-secondary px-3 py-3 text-sm text-muted-foreground">No messages yet. Ask about the counter, or send the checklist.</li>
        ) : null}
        {messages.map((message) => {
          const mine = message.senderId === accountId;
          return (
            <li key={message.id} className={cn("flex", mine ? "justify-end" : "justify-start")}>
              {message.checklist ? (
                <ChecklistCard share={message.checklist} mine={mine} />
              ) : (
                <span
                  className={cn(
                    "max-w-[85%] rounded-2xl px-3 py-2 text-sm leading-5",
                    mine ? "bg-foreground text-background" : "bg-secondary text-foreground",
                  )}
                >
                  {message.body}
                </span>
              )}
            </li>
          );
        })}
      </ul>
      <div className="flex flex-col gap-2">
        <Button type="button" variant="outline" className="h-10 w-fit" onClick={() => void sendChecklist()} disabled={sendingChecklist || booking.paymentState !== "paid"}>
          <ClipboardList className="size-4" />
          {sendingChecklist ? "Sending checklist…" : "Send checklist"}
        </Button>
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
    </div>
  );
}
