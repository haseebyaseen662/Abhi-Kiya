import type { Metadata } from "next";
import { Suspense } from "react";

import { BookingComplete } from "@/components/app/booking-complete";
import { BookingScreen } from "@/components/app/booking-screen";

export const metadata: Metadata = {
  title: "Booking confirmed",
  description: "Confirmation for an Abhi Kiya Rs 50 booking.",
};

export default function BookingCompletePage() {
  return (
    <Suspense
      fallback={
        <BookingScreen eyebrow="Booking" title="Checking your payment">
          <p className="text-base leading-7 text-muted-foreground">Please wait a moment.</p>
        </BookingScreen>
      }
    >
      <BookingComplete />
    </Suspense>
  );
}
