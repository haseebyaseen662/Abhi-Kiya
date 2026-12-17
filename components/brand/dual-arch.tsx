import { cn } from "@/lib/utils";

export function DualArch({ className }: { className?: string }) {
  return (
    <svg
      className={cn("pointer-events-none absolute inset-0 h-full w-full text-frame", className)}
      viewBox="0 0 1200 800"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      aria-hidden="true"
    >
      <g className="arch-pair">
        <path d="M70 800V250C70 120 180 48 320 48" stroke="currentColor" strokeWidth="1.4" />
        <path d="M112 800V270C112 150 200 90 320 90" stroke="currentColor" strokeWidth="1.4" />
        <path d="M1130 800V250C1130 120 1020 48 880 48" stroke="currentColor" strokeWidth="1.4" />
        <path d="M1088 800V270C1088 150 1000 90 880 90" stroke="currentColor" strokeWidth="1.4" />
      </g>
    </svg>
  );
}
