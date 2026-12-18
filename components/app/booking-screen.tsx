import { AbhiKiyaLogo } from "@/components/brand/abhi-kiya-logo";

export function BookingScreen({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-lg flex-col justify-center gap-6 bg-background px-5 py-16">
      <AbhiKiyaLogo size="nav" />
      <div className="flex flex-col gap-3">
        <p className="text-sm font-semibold tracking-[0.16em] text-primary uppercase">{eyebrow}</p>
        <h1 className="text-4xl font-extrabold tracking-tight text-balance">{title}</h1>
      </div>
      {children}
    </main>
  );
}
