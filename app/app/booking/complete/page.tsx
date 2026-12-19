import type { Metadata } from "next";
import { Suspense } from "react";

import { BookingComplete } from "@/components/app/booking-complete";
import { BookingScreen } from "@/components/app/booking-screen";

export const metadata: Metadata = {
  title: "Booking",
  description: "See whether your Rs 50 booking is confirmed.",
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
