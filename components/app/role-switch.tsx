"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeftRight } from "lucide-react";

import type { AccountProfile } from "@/lib/account";
import { enableGuideProfile, setActiveView } from "@/lib/app-actions";
import { cn } from "@/lib/utils";

export function RoleSwitch({ account, compact = false }: { account: AccountProfile | null; compact?: boolean }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  if (!account) return null;

  const guideView = account.role === "guide";
  const label = guideView ? "Switch to seeker account" : "Switch to guide account";

  async function onSwitch() {
    if (!account) return;
    setPending(true);
    setError(null);
    const result = !guideView && !account.guideEnabled ? await enableGuideProfile() : await setActiveView(guideView ? "seeker" : "guide");
    setPending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    router.refresh();
  }

  return (
    <div className={cn("flex flex-col gap-2", compact && "items-stretch")}>
      <button
        type="button"
        onClick={() => void onSwitch()}
        disabled={pending}
        className={cn(
          "inline-flex items-center justify-center gap-2 rounded-2xl bg-foreground px-3 py-3 text-sm font-semibold text-background shadow-[0_12px_24px_-18px_rgba(20,21,24,0.8)]",
          compact && "px-3 py-2 text-[12px]",
        )}
      >
        <ArrowLeftRight className="size-4 text-primary" strokeWidth={2.2} />
        {pending ? "Switching…" : label}
      </button>
      {error ? <p className="text-xs leading-5 text-muted-foreground">{error}</p> : null}
    </div>
  );
}
