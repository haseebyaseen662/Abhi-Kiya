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
    <main className="relative min-h-dvh overflow-hidden bg-background">
      <div
        className={cn(
          "pointer-events-none absolute top-0 right-0 size-72 rounded-full blur-3xl",
          tone === "ok" ? "bg-primary/20" : tone === "warn" ? "bg-[#f3c7a4]" : "bg-secondary",
        )}
      />
      <div className="relative mx-auto flex min-h-dvh w-full max-w-lg flex-col justify-center gap-5 px-5 py-10">
        <AbhiKiyaLogo size="nav" />
        <div className="flex flex-col gap-2">
          <p className="text-sm font-semibold tracking-[0.16em] text-primary uppercase">{eyebrow}</p>
          <h1 className="text-4xl font-extrabold tracking-tight text-balance">{title}</h1>
        </div>
        <div className="flex flex-col gap-4">{children}</div>
      </div>
    </main>
  );
}
