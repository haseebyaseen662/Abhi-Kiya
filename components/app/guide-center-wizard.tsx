"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BookOpen, Building2, Car, Check, Flame, IdCard, Zap, type LucideIcon } from "lucide-react";

import { AbhiKiyaLogo } from "@/components/brand/abhi-kiya-logo";
import { Button } from "@/components/ui/button";
import type { AccountProfile } from "@/lib/account";
import { saveGuideCenter } from "@/lib/app-actions";
import { signOut } from "@/lib/auth-actions";
import { centerChoices, type CatalogCenter } from "@/lib/catalog";
import { cn } from "@/lib/utils";

const officeIcons: Record<string, LucideIcon> = {
  NADRA: IdCard,
  LESCO: Zap,
  SNGPL: Flame,
  Passport: BookOpen,
  Excise: Car,
};

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

type Step = "choose" | "review" | "done";

export function GuideCenterWizard({
  account,
  centers,
}: {
  account: AccountProfile;
  centers: CatalogCenter[];
}) {
  const router = useRouter();
  const choices = centerChoices(centers).filter((center) => uuidPattern.test(center.id));
  const [step, setStep] = useState<Step>("choose");
  const [centerId, setCenterId] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const selected = centers.find((center) => center.id === centerId) ?? null;
  const selectedLabel = selected ? `${selected.office} · ${selected.branch}` : "";

  async function save() {
    if (!centerId) {
      setError("Choose the service center you visited.");
      return;
    }
    setPending(true);
    setError(null);
    const result = await saveGuideCenter(centerId);
    setPending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setStep("done");
  }

  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <header className="flex items-center justify-between gap-3 px-5 pt-5 pb-2 sm:px-8">
        <AbhiKiyaLogo size="nav" />
        <form action={signOut}>
          <Button type="submit" variant="outline" className="h-11 px-4">
            Log out
          </Button>
        </form>
      </header>

      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-6 px-5 py-8 sm:py-12">
        <div className="flex flex-col gap-3">
          <p className="text-sm font-semibold tracking-[0.14em] text-primary uppercase">Guide setup</p>
          <ol className="flex items-center gap-2" aria-label="Setup steps">
            {(
              [
                ["choose", "1"],
                ["review", "2"],
                ["done", "3"],
              ] as const
            ).map(([id, label], index) => {
              const active = step === id;
              const complete = (step === "review" && id === "choose") || (step === "done" && id !== "done");
              return (
                <li key={id} className="flex items-center gap-2">
                  <span
                    className={cn(
                      "grid size-8 place-items-center rounded-full text-sm font-semibold",
                      active || complete ? "bg-foreground text-background" : "bg-secondary text-foreground/70",
                    )}
                    aria-current={active ? "step" : undefined}
                  >
                    {complete ? <Check strokeWidth={2} className="size-4" /> : label}
                  </span>
                  {index < 2 ? <span className="h-px w-6 bg-border sm:w-10" aria-hidden="true" /> : null}
                </li>
              );
            })}
          </ol>
        </div>

        {step === "choose" ? (
          <section className="flex flex-col gap-5 rounded-2xl bg-card p-5 ring-1 ring-foreground/10 sm:p-6">
            <div className="flex flex-col gap-2">
              <h1 className="text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">
                Which service center did you visit?
              </h1>
              <p className="text-base leading-7 text-muted-foreground">
                Hi {account.displayName}. Choose the branch from your recent visit so seekers can find your checklist.
              </p>
            </div>
            {choices.length === 0 ? (
              <p className="text-sm text-muted-foreground">Service centers could not be loaded. Try again shortly.</p>
            ) : (
              <div className="flex flex-col gap-2" role="listbox" aria-label="Service center visited">
                {choices.map((choice) => {
                  const center = centers.find((item) => item.id === choice.id);
                  const Icon = officeIcons[center?.office ?? ""] ?? Building2;
                  const pressed = centerId === choice.id;
                  return (
                    <button
                      key={choice.id}
                      type="button"
                      role="option"
                      aria-selected={pressed}
                      onClick={() => {
                        setCenterId(choice.id);
                        setError(null);
                      }}
                      className={cn(
                        "flex min-h-14 items-center gap-3 rounded-2xl bg-background px-3 py-3 text-left ring-1 ring-foreground/10",
                        pressed && "ring-2 ring-primary",
                      )}
                    >
                      <span className="grid size-11 shrink-0 place-items-center rounded-full bg-secondary">
                        <Icon strokeWidth={2} className="size-5" />
                      </span>
                      <span className="flex min-w-0 flex-col">
                        <span className="font-semibold">{center?.office ?? choice.label}</span>
                        <span className="text-sm text-muted-foreground">{center?.branch ?? ""}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
            {error ? <p className="text-sm text-destructive">{error}</p> : null}
            <Button
              type="button"
              variant="ink"
              size="xl"
              disabled={!centerId}
              onClick={() => {
                setError(null);
                setStep("review");
              }}
            >
              Continue
            </Button>
          </section>
        ) : null}

        {step === "review" ? (
          <section className="flex flex-col gap-5 rounded-2xl bg-card p-5 ring-1 ring-foreground/10 sm:p-6">
            <div className="flex flex-col gap-2">
              <h1 className="text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">Review your visit</h1>
              <p className="text-base leading-7 text-muted-foreground">
                Save this service center on your guide profile. You can log visits after this.
              </p>
            </div>
            <div className="rounded-2xl bg-secondary px-4 py-4">
              <p className="text-sm font-semibold tracking-[0.14em] text-primary uppercase">Service center visited</p>
              <p className="mt-2 text-xl font-extrabold tracking-tight">{selectedLabel}</p>
              {selected?.city ? <p className="text-sm text-muted-foreground">{selected.city}</p> : null}
            </div>
            {error ? <p className="text-sm text-destructive">{error}</p> : null}
            <div className="flex flex-col gap-2 sm:flex-row">
              <Button type="button" variant="outline" size="xl" className="sm:flex-1" onClick={() => setStep("choose")} disabled={pending}>
                Back
              </Button>
              <Button type="button" variant="ink" size="xl" className="sm:flex-1" onClick={() => void save()} disabled={pending}>
                {pending ? "Saving…" : "Save service center"}
              </Button>
            </div>
          </section>
        ) : null}

        {step === "done" ? (
          <section className="flex flex-col gap-5 rounded-2xl bg-card p-5 ring-1 ring-foreground/10 sm:p-6">
            <div className="flex flex-col gap-2">
              <h1 className="text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">Service center saved</h1>
              <p className="text-base leading-7 text-muted-foreground">
                {selectedLabel} is on your guide profile. Continue to guide home to log a visit.
              </p>
            </div>
            <Button type="button" variant="ink" size="xl" onClick={() => router.refresh()}>
              Continue to guide home
            </Button>
          </section>
        ) : null}
      </main>
    </div>
  );
}
