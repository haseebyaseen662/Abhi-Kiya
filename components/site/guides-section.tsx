"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const rate = 40;

export function GuidesSection() {
  const [bookings, setBookings] = useState(5);
  const weekly = bookings * rate;
  const monthly = weekly * 4;

  return (
    <section id="guides" className="scroll-mt-28 bg-card px-5 py-20 sm:py-28">
      <div className="mx-auto grid w-full max-w-6xl items-center gap-10 lg:grid-cols-2">
        <div className="flex flex-col items-start gap-4">
          <p className="text-sm font-semibold tracking-[0.16em] text-primary uppercase">For guides</p>
          <h2 className="text-4xl font-extrabold tracking-tight text-balance sm:text-5xl">Your visit can pay Rs 40.</h2>
          <p className="text-lg leading-8 text-pretty text-muted-foreground">
            You already stood at NADRA, LESCO, SNGPL, Passport, or Excise. Write the list the counter used, answer one
            booking, and keep Rs 40.
          </p>
          <Link href="/register?role=guide" className={cn(buttonVariants({ variant: "ink", size: "xl" }))}>
            Earn as a Guide
            <ArrowRight data-icon="inline-end" className="text-primary" />
          </Link>
        </div>
        <div className="flex flex-col gap-6 rounded-2xl bg-background p-6 ring-1 ring-foreground/10">
          <div className="flex items-end justify-between gap-4">
            <label htmlFor="bookings" className="text-sm font-semibold">
              Answered bookings each week
            </label>
            <p className="text-3xl font-extrabold tracking-tight text-primary">{bookings}</p>
          </div>
          <input
            id="bookings"
            type="range"
            min={1}
            max={20}
            step={1}
            value={bookings}
            onChange={(event) => setBookings(Number(event.target.value))}
            className="accent-primary"
          />
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1 rounded-2xl bg-secondary p-4">
              <p className="text-sm text-muted-foreground">Each week</p>
              <p className="text-2xl font-extrabold tracking-tight">Rs {weekly.toLocaleString("en-PK")}</p>
              <p className="text-xs text-muted-foreground">
                {bookings} × Rs {rate}
              </p>
            </div>
            <div className="flex flex-col gap-1 rounded-2xl bg-foreground p-4 text-background">
              <p className="text-sm text-background/70">About each month</p>
              <p className="text-2xl font-extrabold tracking-tight">Rs {monthly.toLocaleString("en-PK")}</p>
              <p className="text-xs text-background/60">Four weeks at the same pace</p>
            </div>
          </div>
          <p className="text-sm leading-6 text-muted-foreground">
            One fresh visit, written once, can be unlocked by more than one person heading to that same branch.
          </p>
        </div>
      </div>
    </section>
  );
}
