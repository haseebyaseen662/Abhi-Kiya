"use client";

import { Lock } from "lucide-react";

import { cn } from "@/lib/utils";

export function LockedChecklist({ count, unlocking = false }: { count: number; unlocking?: boolean }) {
  const lines = Math.min(Math.max(count, 3), 5);
  return (
    <div className="locked-stage relative mx-auto w-full max-w-sm py-2" aria-hidden="true">
      <div className="locked-card-back absolute inset-x-6 top-4 h-[11.5rem] rounded-[1.4rem] bg-[#f3e0cf]" />
      <div
        className={cn(
          "locked-card relative mx-auto w-[92%] rounded-[1.5rem] border border-[#ead7c4] bg-white p-4 shadow-[0_22px_40px_-24px_rgba(80,48,20,0.55)]",
          unlocking && "locked-card-open",
        )}
      >
        <div className="mb-3 flex items-center justify-between gap-3">
          <p className="text-sm font-bold">Today’s counter list</p>
          <span className={cn("grid size-9 place-items-center rounded-full bg-secondary text-primary", unlocking && "lock-pop")}>
            <Lock className="size-4" strokeWidth={2.2} />
          </span>
        </div>
        <ul className="flex flex-col gap-2">
          {Array.from({ length: lines }).map((_, index) => (
            <li key={index} className="flex items-center gap-2">
              <span className="size-4 rounded-md border border-dashed border-primary/50" />
              <span className="h-2.5 flex-1 rounded-full bg-secondary" style={{ width: `${88 - index * 8}%` }} />
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs font-medium text-muted-foreground">{count} documents stay hidden until Rs 50 is confirmed.</p>
      </div>
    </div>
  );
}
