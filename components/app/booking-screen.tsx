import { AbhiKiyaLogo } from "@/components/brand/abhi-kiya-logo";
import { cn } from "@/lib/utils";

export function BookingScreen({
  eyebrow,
  title,
  children,
  tone = "neutral",
}: {
  eyebrow: string;
  title: string;
  children: React.ReactNode;
  tone?: "neutral" | "ok" | "warn";
}) {
  return (
    <main className="relative mx-auto flex min-h-dvh w-full max-w-lg flex-col justify-center gap-5 overflow-hidden bg-background px-5 py-10">
      <div
        className={cn(
          "pointer-events-none absolute -top-16 -right-10 size-48 rounded-full blur-2xl",
          tone === "ok" ? "bg-primary/20" : tone === "warn" ? "bg-[#f3c7a4]" : "bg-secondary",
        )}
      />
      <AbhiKiyaLogo size="nav" />
      <div className="relative flex flex-col gap-2">
        <p className="text-sm font-semibold tracking-[0.16em] text-primary uppercase">{eyebrow}</p>
        <h1 className="text-4xl font-extrabold tracking-tight text-balance">{title}</h1>
      </div>
      <div className="relative flex flex-col gap-4">{children}</div>
    </main>
  );
}
