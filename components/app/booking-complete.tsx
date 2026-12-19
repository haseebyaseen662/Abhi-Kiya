"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

import { BookingScreen } from "@/components/app/booking-screen";
import { buttonVariants } from "@/components/ui/button";
import { findPaidBooking } from "@/lib/app-actions";
import { cn } from "@/lib/utils";

type VerifyResponse = {
  verified?: boolean;
  status?: string;
  error?: string;
};

export function BookingComplete() {
  const params = useSearchParams();
  const tracker = params.get("tracker")?.trim() ?? "";
  const signature = params.get("sig")?.trim() ?? "";
  const [checklist, setChecklist] = useState<string[]>([]);
  const [summary, setSummary] = useState("");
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
        const response = await fetch(`/api/payments/verify?${query.toString()}`);
        const payload = (await response.json()) as VerifyResponse;
        if (cancelled) return;
        if (!response.ok) {
          setState("error");
          setMessage(payload.error ?? "We could not confirm this payment. Please try again.");
          return;
        }
        const booking = await findPaidBooking(tracker);
        if (payload.verified || booking) {
          if (booking) {
            setSummary(booking.summary);
            setChecklist(booking.checklist);
          } else {
            setSummary("Your Rs 50 booking is confirmed and the checklist is unlocked.");
          }
          setState("paid");
          return;
        }
        setState("pending");
        setMessage("This payment is not confirmed yet. No checklist has been unlocked.");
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
      <BookingScreen eyebrow="Booking" title="Payment not confirmed">
        <p className="text-base leading-7 text-muted-foreground">{message}</p>
        <Link href="/app" className={cn(buttonVariants({ variant: "ink", size: "xl" }), "w-fit")}>
          Back to the app
        </Link>
      </BookingScreen>
    );
  }

  return (
    <BookingScreen eyebrow="Booking confirmed" title="Booking confirmed — Rs 50 paid">
      <p className="text-base leading-7 text-muted-foreground">{summary}</p>
      {checklist.length > 0 ? (
        <ol className="flex list-decimal flex-col gap-2 rounded-2xl bg-card p-5 pl-9 text-sm leading-6 ring-1 ring-foreground/10">
          {checklist.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ol>
      ) : null}
      <Link href="/app" className={cn(buttonVariants({ variant: "ink", size: "xl" }), "w-fit")}>
        Back to the app
      </Link>
    </BookingScreen>
  );
}
