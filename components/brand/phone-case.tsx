import { cn } from "@/lib/utils";

export function PhoneCase({
  children,
  className,
  bleed = false,
}: {
  children: React.ReactNode;
  className?: string;
  bleed?: boolean;
}) {
  return (
    <div className={cn("relative w-full", className)}>
      <span
        aria-hidden="true"
        className="absolute top-[22%] -left-[3px] z-20 h-6 w-[4px] rounded-l-sm bg-gradient-to-b from-[#f2f3f5] via-[#8b9096] to-[#3e4248] shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]"
      />
      <span
        aria-hidden="true"
        className="absolute top-[32%] -left-[3px] z-20 h-11 w-[4px] rounded-l-sm bg-gradient-to-b from-[#f2f3f5] via-[#8b9096] to-[#3e4248] shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]"
      />
      <span
        aria-hidden="true"
        className="absolute top-[44%] -left-[3px] z-20 h-11 w-[4px] rounded-l-sm bg-gradient-to-b from-[#f2f3f5] via-[#8b9096] to-[#3e4248] shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]"
      />
      <span
        aria-hidden="true"
        className="absolute top-[30%] -right-[3px] z-20 h-16 w-[4px] rounded-r-sm bg-gradient-to-b from-[#f4f5f7] via-[#7d8288] to-[#2f3338] shadow-[inset_0_1px_0_rgba(255,255,255,0.75)]"
      />
      <div
        className="relative h-full rounded-[2.7rem] p-px shadow-[0_28px_50px_-18px_rgba(20,21,24,0.55),0_10px_24px_-12px_rgba(20,21,24,0.35)]"
        style={{
          backgroundImage:
            "linear-gradient(165deg, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.2) 12%, rgba(90,94,99,0.4) 38%, rgba(20,21,24,0.55) 70%, rgba(255,255,255,0.55) 100%)",
        }}
      >
        <div
          className="relative h-full overflow-hidden rounded-[2.65rem] p-[11px]"
          style={{
            backgroundImage:
              "linear-gradient(180deg, rgba(255,255,255,0.28), transparent 16%), repeating-linear-gradient(90deg, rgba(255,255,255,0.05) 0 1px, transparent 1px 3px), linear-gradient(155deg, #b7bcc2 0%, #6d7278 22%, #3c4046 48%, #8a9096 72%, #2a2e33 100%)",
          }}
        >
          <div className="pointer-events-none absolute inset-[11px] rounded-[2rem] shadow-[inset_0_1px_0_rgba(255,255,255,0.55),inset_0_-2px_4px_rgba(0,0,0,0.45)]" />
          <div className="relative h-full overflow-hidden rounded-[1.85rem] bg-[#050506] p-[3px] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)]">
            <div className="relative h-full overflow-hidden rounded-[1.65rem] bg-background">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-2.5 left-1/2 z-30 h-[22px] w-[5.4rem] -translate-x-1/2 rounded-full bg-[#0b0c0e] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.12),0_1px_2px_rgba(0,0,0,0.4)]"
              >
                <span className="absolute top-1/2 right-3 size-1.5 -translate-y-1/2 rounded-full bg-[#1c1e22] ring-1 ring-white/10" />
              </div>
              {bleed ? <div className="absolute inset-0">{children}</div> : <div className="h-full pt-7">{children}</div>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
