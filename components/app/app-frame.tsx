"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

import { DesktopApp } from "@/components/app/desktop-app";
import { GuideCenterWizard } from "@/components/app/guide-center-wizard";
import { MobileApp } from "@/components/app/mobile-app";
import type { AppTabId } from "@/components/app/app-tabs";
import type { AppSnapshot } from "@/lib/app-types";

function asTab(value: string | null): AppTabId | undefined {
  if (value === "home" || value === "bookings" || value === "messages" || value === "account") return value;
  return undefined;
}

export function AppFrame({ snapshot }: { snapshot: AppSnapshot }) {
  const params = useSearchParams();
  const [desktop, setDesktop] = useState<boolean | null>(null);
  const initialTab = asTab(params.get("tab"));
  const initialBookingId = params.get("booking");

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1024px)");
    const update = () => setDesktop(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  if (desktop === null) return <div className="min-h-dvh bg-background" />;

  if (snapshot.account?.role === "guide" && snapshot.account.guideEnabled && !snapshot.account.centerId) {
    return <GuideCenterWizard account={snapshot.account} centers={snapshot.centers} />;
  }

  if (!desktop) {
    return (
      <div className="h-dvh bg-background">
        <MobileApp snapshot={snapshot} initialTab={initialTab} initialBookingId={initialBookingId} />
      </div>
    );
  }

  return <DesktopApp snapshot={snapshot} initialTab={initialTab} initialBookingId={initialBookingId} />;
}
