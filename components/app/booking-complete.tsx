"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Check, MessageCircle } from "lucide-react";

import { BookingScreen } from "@/components/app/booking-screen";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type ConfirmedBooking = {
  id?: string;
  summary?: string;
  checklist?: string[];
  branch?: string;
  serviceName?: string;
  guideName?: string;
};

type VerifyResponse = {
  verified?: boolean;
  status?: string;
  error?: string;
  booking?: ConfirmedBooking | null;
};

const RETRY_MS = 1200;
const RETRY_LIMIT = 6;

function wait(ms: number) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

export function BookingComplete() {
  const params = useSearchParams();
  const tracker = params.get("tracker")?.trim() ?? "";
  const signature = params.get("sig")?.trim() ?? "";
  const [checklist, setChecklist] = useState<string[]>([]);
  const [summary, setSummary] = useState("");
  const [bookingId, setBookingId] = useState("");
  const [titleBits, setTitleBits] = useState({ branch: "", serviceName: "", guideName: "" });
  const [state, setState] = useState<"loading" | "paid" | "pending" | "error">(tracker ? "loading" : "pending");
  const [message, setMessage] = useState(
    tracker ? "" : "We have not received a payment reference for this booking yet.",
  );

  useEffect(() => {
    if (!tracker) return;

    let cancelled = false;
    async function confirm() {
      try {
        const query = new URLSearchParams({ tracker });
        if (signature) query.set("sig", signature);

        for (let attempt = 0; attempt < RETRY_LIMIT; attempt += 1) {
          const response = await fetch(`/api/payments/verify?${query.toString()}`, { cache: "no-store" });
          const payload = (await response.json()) as VerifyResponse;
          if (cancelled) return;
          if (!response.ok) {
            setState("error");
            setMessage(payload.error ?? "We could not confirm this payment. Please try again.");
            return;
          }
          if (payload.verified) {
            setSummary(payload.booking?.summary ?? "Your Rs 50 booking is confirmed and the checklist is unlocked.");
            setChecklist(payload.booking?.checklist ?? []);
            setBookingId(payload.booking?.id ?? "");
            setTitleBits({
              branch: payload.booking?.branch ?? "",
              serviceName: payload.booking?.serviceName ?? "",
              guideName: payload.booking?.guideName ?? "",
            });
            setState("paid");
            return;
          }
          if (attempt < RETRY_LIMIT - 1) await wait(RETRY_MS);
        }

        if (!cancelled) {
          setState("pending");
          setMessage("This payment is not confirmed yet. No checklist has been unlocked.");
        }
      } catch {
        if (!cancelled) {
          setState("error");
          setMessage("We could not confirm this payment. Please try again.");
        }
      }
    }

    void confirm();
    return () => {
      cancelled = true;
    };
  }, [tracker, signature]);

  if (state === "loading") {
    return (
      <BookingScreen eyebrow="Booking" title="Checking your payment">
        <p className="text-base leading-7 text-muted-foreground">Please wait a moment.</p>
      </BookingScreen>
    );
  }

  if (state !== "paid") {
    return (
      <BookingScreen eyebrow="Booking" title="Payment not confirmed" tone="warn">
        <div className="pay-card rounded-[1.6rem] bg-card p-5 shadow-[0_22px_40px_-28px_rgba(20,21,24,0.45)] ring-1 ring-foreground/10">
          <p className="text-base leading-7 text-muted-foreground">{message}</p>
        </div>
        <Link href="/app" className={cn(buttonVariants({ variant: "ink", size: "xl" }), "w-fit")}>
          Back to the app
        </Link>
      </BookingScreen>
    );
  }

  const chatHref = bookingId ? `/app?tab=messages&booking=${bookingId}` : "/app?tab=messages";

  return (
    <BookingScreen eyebrow="Booking confirmed" title="Payment successful" tone="ok">
      <p className="text-base leading-7 text-muted-foreground">{summary}</p>
      <div className="pay-card rounded-[1.6rem] bg-card p-5 shadow-[0_22px_40px_-28px_rgba(20,21,24,0.45)] ring-1 ring-foreground/10">
        <p className="text-xs font-semibold tracking-[0.14em] text-primary uppercase">Unlocked checklist</p>
        <p className="mt-1 text-lg font-bold">
          {[titleBits.branch, titleBits.serviceName].filter(Boolean).join(" · ") || "Your checklist"}
        </p>
        {titleBits.guideName ? <p className="text-sm text-muted-foreground">From {titleBits.guideName}</p> : null}
        {checklist.length > 0 ? (
          <ul className="mt-4 flex flex-col gap-2">
            {checklist.map((item) => (
              <li key={item} className="flex items-start gap-2 text-sm leading-6">
                <Check className="mt-1 size-4 text-primary" strokeWidth={2.4} />
                {item}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Link href={chatHref} className={cn(buttonVariants({ variant: "ink", size: "xl" }), "w-fit")}>
          <MessageCircle className="size-4" />
          Chat with seller
        </Link>
        <Link href="/app?tab=bookings" className={cn(buttonVariants({ variant: "outline", size: "xl" }), "w-fit")}>
          Open bookings
        </Link>
      </div>
    </BookingScreen>
  );
}
