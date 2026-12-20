import type { Metadata } from "next";
import Link from "next/link";

import { BookingScreen } from "@/components/app/booking-screen";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Payment cancelled",
  description: "No charge was made for this Abhi Kiya booking.",
};

export default function BookingCancelledPage() {
  return (
    <BookingScreen eyebrow="Checkout" title="Payment unsuccessful" tone="warn">
      <div className="pay-card rounded-[1.6rem] bg-card p-5 shadow-[0_22px_40px_-28px_rgba(20,21,24,0.45)] ring-1 ring-foreground/10">
        <p className="text-base leading-7 text-muted-foreground">
          You left checkout before paying. The Rs 50 booking was not charged, and the checklist stays locked.
        </p>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Link href="/app" className={cn(buttonVariants({ variant: "ink", size: "xl" }))}>
          Try again
        </Link>
        <Link href="/app" className={cn(buttonVariants({ variant: "outline", size: "xl" }))}>
          Back to the app
        </Link>
      </div>
    </BookingScreen>
  );
}
