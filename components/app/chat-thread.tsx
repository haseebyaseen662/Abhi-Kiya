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

let checklistColumnsAvailable: boolean | null = null;

async function loadMessages(client: NonNullable<ReturnType<typeof createClient>>, bookingId: string) {
  if (checklistColumnsAvailable !== false) {
    const extended = await client
      .from("chat_messages")
      .select("id, booking_id, sender_id, body, created_at, kind, checklist_payload")
      .eq("booking_id", bookingId)
      .order("created_at", { ascending: true });
    if (!extended.error) {
      checklistColumnsAvailable = true;
      return extended.data ?? [];
    }
    checklistColumnsAvailable = false;
  }
  const fallback = await client
    .from("chat_messages")
    .select("id, booking_id, sender_id, body, created_at")
    .eq("booking_id", bookingId)
    .order("created_at", { ascending: true });
  return fallback.data ?? [];
}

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

export function useBookingChat(bookingId: string) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sendingChecklist, setSendingChecklist] = useState(false);

  useEffect(() => {
    let active = true;
    const supabase = createClient();
    if (!supabase) return;
    const client = supabase;

    async function load() {
      const rows = await loadMessages(client, bookingId);
      if (!active) return;
      setMessages(mapRows(rows));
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
  }, [bookingId]);

  async function refresh() {
    const supabase = createClient();
    if (!supabase) return;
    const rows = await loadMessages(supabase, bookingId);
    setMessages(mapRows(rows));
  }

  async function send() {
    const result = await sendChatMessage(bookingId, draft);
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
    const result = await sendChecklistMessage(bookingId);
    setSendingChecklist(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setError(null);
    await refresh();
  }

  return { messages, draft, setDraft, error, sendingChecklist, send, sendChecklist };
}

export function ChatMessages({
  accountId,
  messages,
  scroll = false,
}: {
  accountId: string;
  messages: ChatMessage[];
  scroll?: boolean;
}) {
  return (
    <ul className={cn("flex flex-col gap-2", scroll && "phone-scroll min-h-0 flex-1 overflow-y-auto pr-1")}>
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
                  "chat-bubble max-w-[85%] rounded-2xl px-3 py-2 text-sm leading-5",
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
  );
}

export function ChatComposer({
  booking,
  draft,
  setDraft,
  error,
  sendingChecklist,
  send,
  sendChecklist,
}: {
  booking: BookingRecord;
  draft: string;
  setDraft: (value: string) => void;
  error: string | null;
  sendingChecklist: boolean;
  send: () => Promise<void>;
  sendChecklist: () => Promise<void>;
}) {
  return (
    <div className="flex shrink-0 flex-col gap-2 bg-background pt-2">
      <Button
        type="button"
        variant="outline"
        className="h-10 w-fit"
        onClick={() => void sendChecklist()}
        disabled={sendingChecklist || booking.paymentState !== "paid"}
      >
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
  );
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
  const chat = useBookingChat(booking.id);
  const fill = wide || compact;

  return (
    <div className={cn("flex flex-col gap-3", fill && "h-full min-h-0")}>
      <ChatMessages accountId={accountId} messages={chat.messages} scroll={fill} />
      <ChatComposer booking={booking} {...chat} />
    </div>
  );
}
