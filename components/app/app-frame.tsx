"use client";

import { useEffect, useState } from "react";

import { DesktopApp } from "@/components/app/desktop-app";
import { GuideCenterWizard } from "@/components/app/guide-center-wizard";
import { MobileApp } from "@/components/app/mobile-app";
import type { AppSnapshot } from "@/lib/app-types";

export function AppFrame({ snapshot }: { snapshot: AppSnapshot }) {
  const [desktop, setDesktop] = useState<boolean | null>(null);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1024px)");
    const update = () => setDesktop(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  if (desktop === null) return <div className="min-h-dvh bg-background" />;

  if (snapshot.account?.role === "guide" && !snapshot.account.centerId) {
    return <GuideCenterWizard account={snapshot.account} centers={snapshot.centers} />;
  }

  if (!desktop) {
    return (
      <div className="h-dvh bg-background">
        <MobileApp snapshot={snapshot} />
      </div>
    );
  }

  return <DesktopApp snapshot={snapshot} />;
}
