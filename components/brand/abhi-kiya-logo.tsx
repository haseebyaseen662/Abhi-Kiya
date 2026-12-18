import { cn } from "@/lib/utils";

type AbhiKiyaLogoProps = {
  className?: string;
  variant?: "lockup" | "mark";
  tone?: "default" | "onDark";
  mark?: "brand" | "inverse";
  size?: "sm" | "app" | "nav" | "md" | "lg";
};

const sizes = {
  sm: { mark: "size-8", word: "text-xl" },
  app: { mark: "size-10", word: "text-2xl" },
  nav: { mark: "size-11", word: "text-[1.7rem]" },
  md: { mark: "size-11", word: "text-[1.65rem]" },
  lg: { mark: "size-14", word: "text-[2rem]" },
} as const;

export function AbhiKiyaLogo({
  className,
  variant = "lockup",
  tone = "default",
  mark = "brand",
  size = "md",
}: AbhiKiyaLogoProps) {
  const face = mark === "inverse" ? "#FF5A00" : "#FFFFFF";
  const scale = sizes[size];

  return (
    <span className={cn("inline-flex items-center gap-3", className)}>
      <svg
        viewBox="0 0 64 64"
        className={cn("shrink-0", scale.mark, mark === "inverse" ? "text-white" : "text-primary")}
        aria-hidden={variant === "lockup" ? true : undefined}
        role={variant === "mark" ? "img" : undefined}
        aria-label={variant === "mark" ? "Abhi Kiya" : undefined}
      >
        <path
          fill="currentColor"
          d="M32 8a20 20 0 1 1-3.47 39.7L8 58l5.87-21.55A20 20 0 0 1 32 8z"
        />
        <circle cx="25.2" cy="25" r="2.25" fill={face} />
        <circle cx="37.6" cy="25" r="2.25" fill={face} />
        <path
          d="M23.4 32.4 29 38.1 42.2 25.2"
          fill="none"
          stroke={face}
          strokeWidth="3.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {variant === "lockup" ? (
        <span className={cn("font-extrabold tracking-[-0.045em] whitespace-nowrap", scale.word)}>
          <span className={tone === "onDark" ? "text-background" : "text-foreground"}>Abhi</span>
          <span className="text-primary"> Kiya</span>
        </span>
      ) : null}
    </span>
  );
}
