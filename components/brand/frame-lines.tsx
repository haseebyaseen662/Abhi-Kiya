import { cn } from "@/lib/utils";

export function FrameLines({ className }: { className?: string }) {
  return (
    <div className={cn("pointer-events-none absolute inset-0", className)} aria-hidden="true">
      <div className="absolute inset-2 rounded-[1.7rem] border border-frame" />
      <div className="absolute inset-[7px] rounded-[1.4rem] border border-frame" />
    </div>
  );
}
