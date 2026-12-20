"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, BookOpen, Building2, Car, Flame, IdCard, Search, Star, X, Zap, type LucideIcon } from "lucide-react";

import { ChatComposer, ChatMessages, ChatThread, useBookingChat } from "@/components/app/chat-thread";
import { LockedChecklist } from "@/components/app/locked-checklist";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import type { AccountProfile } from "@/lib/account";
import type { BookingRecord, PublicVisit } from "@/lib/app-types";
import type { CatalogCenter, OfficeChip } from "@/lib/catalog";
import { matchesQuery } from "@/lib/content";
import { initials, visitedLabel } from "@/lib/time";
import { cn } from "@/lib/utils";

const officeIcons: Record<string, LucideIcon> = {
  NADRA: IdCard,
  LESCO: Zap,
  SNGPL: Flame,
  Passport: BookOpen,
  Excise: Car,
};

export function SeekerHome({
  heading: Heading,
  chips,
  centers,
  visits,
  onOpen,
  wide = false,
}: {
  heading: "h1" | "p";
  chips: OfficeChip[];
  centers: CatalogCenter[];
  visits: PublicVisit[];
  onOpen: (visit: PublicVisit) => void;
  wide?: boolean;
}) {
  const [query, setQuery] = useState("");
  const [office, setOffice] = useState<string | null>(null);
  const [centerId, setCenterId] = useState<string | null>(null);
  const [serviceName, setServiceName] = useState<string | null>(null);
  const branches = centers.filter((center) => center.office === office);
  const center = centers.find((item) => item.id === centerId) ?? null;
  const filteredVisits = useMemo(() => {
    return visits.filter((visit) => {
      if (office && visit.office !== office) return false;
      if (center && visit.branch !== center.branch) return false;
      if (serviceName && visit.serviceName !== serviceName) return false;
      return matchesQuery(query, [visit.guideName, visit.office, visit.branch, visit.serviceName, visit.city]);
    });
  }, [visits, office, center, serviceName, query]);

  function chooseOffice(next: string) {
    setOffice((current) => (current === next ? null : next));
    setCenterId(null);
    setServiceName(null);
    const matches = centers.filter((item) => item.office === next);
    if (matches.length === 1) setCenterId(matches[0].id);
  }

  return (
    <div className={cn(wide && "flex flex-col gap-6")}>
      <Heading className={cn("font-semibold tracking-tight", wide ? "text-4xl" : "text-[1.7rem]")}>Walk in ready.</Heading>
      <label className="sr-only" htmlFor="app-search">
        Search service centers and guides
      </label>
      <InputGroup className="h-12 rounded-2xl bg-card">
        <InputGroupInput
          id="app-search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search NADRA, LESCO, CNIC, Passport..."
          className="h-12 text-base"
          type="search"
        />
        <InputGroupAddon align="inline-end">
          <Search strokeWidth={2} />
        </InputGroupAddon>
      </InputGroup>

      <section className="flex flex-col gap-3" data-catalog-source="database">
        <h2 className="text-base font-semibold">Service Centers</h2>
        <div className={cn("grid gap-2", wide ? "grid-cols-4 gap-3 xl:grid-cols-5" : "grid-cols-4")}>
          {chips.map((chip) => {
            const pressed = office === chip.office;
            const Icon = officeIcons[chip.office] ?? Building2;
            return (
              <button
                key={chip.id}
                type="button"
                aria-pressed={pressed}
                onClick={() => chooseOffice(chip.office)}
                className={cn(
                  "flex flex-col items-center gap-2 rounded-2xl bg-card px-1 py-3 ring-1 ring-foreground/10",
                  wide && "px-3 py-5",
                  pressed && "ring-2 ring-primary",
                )}
              >
                <span className="grid size-11 place-items-center rounded-full bg-secondary">
                  <Icon strokeWidth={2} className="size-5" />
                </span>
                <span className="text-[11px] font-medium">{chip.label}</span>
              </button>
            );
          })}
        </div>
        {branches.length > 1 ? (
          <div className="flex flex-wrap gap-2">
            {branches.map((branch) => (
              <button
                key={branch.id}
                type="button"
                aria-pressed={centerId === branch.id}
                onClick={() => {
                  setCenterId(branch.id);
                  setServiceName(null);
                }}
                className={cn(
                  "rounded-full bg-card px-3 py-2 text-sm ring-1 ring-foreground/10",
                  centerId === branch.id && "ring-2 ring-primary",
                )}
              >
                {branch.branch}
              </button>
            ))}
          </div>
        ) : null}
        {center ? (
          <div className="flex flex-wrap gap-2">
            {center.services.map((service) => (
              <button
                key={service.id}
                type="button"
                aria-pressed={serviceName === service.name}
                onClick={() => setServiceName((current) => (current === service.name ? null : service.name))}
                className={cn(
                  "rounded-full bg-secondary px-3 py-2 text-sm",
                  serviceName === service.name && "bg-foreground text-background",
                )}
              >
                {service.name}
              </button>
            ))}
          </div>
        ) : null}
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-base font-semibold">Recent guides</h2>
        {filteredVisits.length > 0 ? (
          <ul className={cn(wide ? "grid grid-cols-1 gap-3 xl:grid-cols-2" : "flex flex-col gap-3")}>
            {filteredVisits.map((visit) => (
              <li key={visit.id}>
                <button
                  type="button"
                  onClick={() => onOpen(visit)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-2xl bg-card p-3 text-left ring-1 ring-foreground/10",
                    wide && "p-4",
                  )}
                >
                  <Avatar size="lg">
                    <AvatarFallback>{initials(visit.guideName)}</AvatarFallback>
                  </Avatar>
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="text-sm font-semibold">
                      {visit.guideName} <span className="font-medium text-primary">· Verified</span>
                    </span>
                    <span className="text-sm leading-5 text-foreground/80">
                      {visit.branch} — {visit.serviceName}
                    </span>
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      {visitedLabel(visit.visitedAt)}
                      <Star className="size-3.5 fill-primary text-primary" strokeWidth={2} />
                      {visit.rating.toFixed(1)}
                    </span>
                  </span>
                  <Badge>Rs 50</Badge>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-2xl bg-secondary px-4 py-5 text-center text-sm">
            {office ? `No verified guide for ${serviceName ?? office} yet.` : "Choose a service center to see who visited today."}
          </p>
        )}
      </section>
    </div>
  );
}

export function GuideSheet({
  visit,
  paid,
  pending,
  account,
  onClose,
  wide = false,
}: {
  visit: PublicVisit;
  paid: boolean;
  pending: boolean;
  account: AccountProfile | null;
  onClose: () => void;
  wide?: boolean;
}) {
  const router = useRouter();
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState<string | null>(null);

  async function pay() {
    if (!account) {
      router.push("/login");
      return;
    }
    if (account.role !== "seeker") {
      setPayError("Log in with a seeker account to book this checklist.");
      return;
    }
    setPaying(true);
    setPayError(null);
    try {
      const response = await fetch("/api/payments/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          visitId: visit.id,
          guideId: visit.id,
          guideName: visit.guideName,
          centerName: `${visit.office} ${visit.branch}`,
          serviceName: visit.serviceName,
        }),
        signal: AbortSignal.timeout(20000),
      });
      const payload = (await response.json()) as { checkoutUrl?: string; resumeUrl?: string; error?: string };
      if (payload.resumeUrl) {
        window.location.assign(payload.resumeUrl);
        return;
      }
      if (!response.ok || !payload.checkoutUrl) {
        setPayError(payload.error ?? "Payment could not be started. Please try again.");
        setPaying(false);
        return;
      }
      window.location.assign(payload.checkoutUrl);
    } catch {
      setPayError("Payment checkout could not be opened. Please try again.");
      setPaying(false);
    }
  }

  return (
    <div className={cn("z-40", wide ? "fixed inset-0 grid place-items-center p-6" : "absolute inset-0")}>
      <button type="button" className="absolute inset-0 bg-foreground/40" aria-label="Close details" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="guide-title"
        className={cn(
          "z-10 flex flex-col overflow-hidden bg-background",
          wide
            ? "relative max-h-[min(40rem,86vh)] w-full max-w-lg rounded-3xl shadow-[0_24px_60px_-28px_rgba(20,21,24,0.55)]"
            : "absolute inset-x-0 bottom-0 max-h-[86%] rounded-t-3xl",
        )}
      >
        <div className="phone-scroll flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pt-3 pb-4">
          {wide ? null : <div className="mx-auto h-1.5 w-12 rounded-full bg-border" />}
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 id="guide-title" className="text-lg font-bold">{visit.guideName}</h2>
              <p className="text-sm text-primary">{visit.office} · {visit.branch}</p>
            </div>
            <button type="button" onClick={onClose} aria-label="Close" className="grid size-9 place-items-center rounded-full bg-secondary">
              <X strokeWidth={2} className="size-4" />
            </button>
          </div>
          <p className="text-sm font-medium">Locked checklist · {visit.checklistCount} documents · visited {visitedLabel(visit.visitedAt)}</p>
          <LockedChecklist count={visit.checklistCount} unlocking={paying} />
          {paid ? <p className="text-sm text-muted-foreground">You already unlocked this checklist. Open Bookings.</p> : null}
        </div>
        <div className="flex shrink-0 flex-col gap-3 bg-foreground p-4 text-background">
          <p className="text-3xl font-extrabold tracking-tight">Rs 50</p>
          <p className="text-sm leading-5 text-background/75">Rs 40 to the guide · Rs 10 platform · Rs 25 refund protection</p>
          {payError ? (
            <p className="text-sm text-secondary" role="alert">
              {payError}
            </p>
          ) : null}
          <Button type="button" variant="secondary" size="xl" onClick={pay} disabled={paying || paid}>
            {paid ? "Checklist unlocked" : paying ? (pending ? "Checking your payment…" : "Starting secure checkout…") : account ? "Unlock for Rs 50" : "Log in to unlock"}
            <ArrowRight data-icon="inline-end" />
          </Button>
        </div>
      </div>
    </div>
  );
}

export function BookingPanel({
  bookings,
  accountId,
  wide = false,
  initialBookingId,
}: {
  bookings: BookingRecord[];
  accountId: string;
  wide?: boolean;
  initialBookingId?: string | null;
}) {
  const router = useRouter();
  const [openId, setOpenId] = useState<string | null>(
    initialBookingId ?? (wide ? (bookings.find((booking) => booking.paymentState === "paid")?.id ?? null) : null),
  );
  const [checks, setChecks] = useState<Record<string, boolean>>({});
  const [details, setDetails] = useState("");
  const [review, setReview] = useState("");
  const [score, setScore] = useState(5);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const open = bookings.find((booking) => booking.id === openId) ?? null;

  async function report() {
    if (!open) return;
    setPending(true);
    const { reportChecklistIssue } = await import("@/lib/app-actions");
    const result = await reportChecklistIssue(open.id, details);
    setMessage(result.ok ? "Report saved. Rs 25 is reviewed for this booking." : result.error);
    setPending(false);
    if (result.ok) router.refresh();
  }

  async function rate() {
    if (!open) return;
    setPending(true);
    const { rateBooking } = await import("@/lib/app-actions");
    const result = await rateBooking(open.id, score, review);
    setMessage(result.ok ? "Rating saved." : result.error);
    setPending(false);
    if (result.ok) router.refresh();
  }

  const list = (
    <>
      {bookings.length === 0 ? (
        <p className="rounded-2xl bg-secondary px-4 py-5 text-sm leading-6">No bookings yet. Unlock a checklist for Rs 50.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {bookings.map((booking) => (
            <li key={booking.id}>
              <button
                type="button"
                onClick={() => setOpenId(booking.id)}
                className={cn(
                  "flex w-full flex-col gap-1 rounded-2xl bg-card p-4 text-left ring-1 ring-foreground/10",
                  wide && openId === booking.id && "ring-2 ring-primary",
                )}
              >
                <Badge variant="secondary" className="w-fit">
                  {booking.paymentState === "paid" ? "Checklist ready" : "Payment pending"}
                </Badge>
                <span className="font-semibold">
                  {booking.branch || "Branch"} — {booking.serviceName || "Service"}
                </span>
                <span className="text-sm text-muted-foreground">
                  {booking.guideName} · Rs {booking.amountPkr}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );

  const detail =
    open && open.paymentState === "paid" ? (
      <div className={cn("grid gap-4", wide && "min-h-[32rem] xl:grid-cols-[minmax(0,1.05fr)_minmax(18rem,0.95fr)]")}>
        <div className="booking-tilt flex flex-col gap-4 rounded-[1.6rem] bg-card p-4 shadow-[0_22px_40px_-28px_rgba(20,21,24,0.5)] ring-1 ring-foreground/10">
          <div>
            <p className="text-xs font-semibold tracking-[0.14em] text-primary uppercase">Unlocked checklist</p>
            <h3 className="mt-1 text-xl font-semibold">
              {open.office} · {open.branch} · {open.serviceName}
            </h3>
            <p className="text-sm text-muted-foreground">{open.guideName}</p>
          </div>
          {open.tip ? <p className="text-sm leading-6 text-muted-foreground">{open.tip}</p> : null}
          <ul className="flex flex-col gap-2">
            {open.checklist.map((item) => (
              <li key={item.id}>
                <label className="flex items-start gap-3 rounded-xl bg-secondary/70 px-3 py-2 text-sm leading-6">
                  <input
                    type="checkbox"
                    className="mt-1 size-4 accent-primary"
                    checked={Boolean(checks[item.id])}
                    onChange={(event) => setChecks((current) => ({ ...current, [item.id]: event.target.checked }))}
                  />
                  {item.label}
                </label>
              </li>
            ))}
          </ul>
          {open.claim ? (
            <p className="w-fit rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-foreground">
              Report {open.claim.status.replaceAll("_", " ")} · Rs {open.claim.refundPkr}
            </p>
          ) : (
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium" htmlFor="issue">
                Report a checklist issue
              </label>
              <textarea
                id="issue"
                value={details}
                onChange={(event) => setDetails(event.target.value)}
                className="min-h-24 rounded-xl border border-input bg-transparent px-3 py-2 text-base"
                placeholder="What did the counter ask for that was not on the list?"
              />
              <Button type="button" variant="outline" onClick={report} disabled={pending}>
                Submit Rs 25 report
              </Button>
            </div>
          )}
          {open.rating ? (
            <p className="w-fit rounded-full bg-secondary px-3 py-1 text-xs font-semibold">Rated {open.rating.score}/5</p>
          ) : (
            <div className="flex flex-col gap-2">
              <p className="text-sm font-medium">Rate the guide</p>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    key={value}
                    type="button"
                    aria-label={`${value} star`}
                    onClick={() => setScore(value)}
                    className={cn("grid size-10 place-items-center rounded-full", score === value ? "bg-primary text-primary-foreground" : "bg-secondary")}
                  >
                    {value}
                  </button>
                ))}
              </div>
              <Input value={review} onChange={(event) => setReview(event.target.value)} placeholder="Optional note" className="h-11 bg-background text-base" />
              <Button type="button" variant="ink" onClick={rate} disabled={pending}>
                Save rating
              </Button>
            </div>
          )}
          {message ? <p className="text-sm text-muted-foreground">{message}</p> : null}
        </div>
        <div className={cn("flex flex-col rounded-[1.6rem] bg-card p-4 shadow-[0_22px_40px_-28px_rgba(20,21,24,0.5)] ring-1 ring-foreground/10", wide ? "min-h-[22rem]" : "mb-2")}>
          <p className="mb-3 text-sm font-semibold">Chat with {open.guideName}</p>
          <ChatThread accountId={accountId} booking={open} compact={wide} />
        </div>
      </div>
    ) : open ? (
      <p className="rounded-2xl bg-secondary px-4 py-5 text-sm leading-6">This booking is still waiting for payment. The checklist stays locked until Rs 50 is confirmed.</p>
    ) : bookings.length > 0 ? (
      <p className="rounded-2xl bg-secondary px-4 py-5 text-sm leading-6">Select a booking to open its checklist.</p>
    ) : null;

  if (wide) {
    return (
      <div className="flex h-full min-h-0 flex-col gap-4">
        <h2 className="text-4xl font-semibold tracking-tight">Bookings</h2>
        <div className="grid min-h-0 flex-1 grid-cols-[minmax(16rem,22rem)_minmax(0,1fr)] gap-6">
          <div className="min-h-0 overflow-y-auto p-1">{list}</div>
          <div className="min-h-0 overflow-y-auto p-1">{detail}</div>
        </div>
      </div>
    );
  }

  if (open) {
    return (
      <MobileBookingScreen
        booking={open}
        accountId={accountId}
        checks={checks}
        setChecks={setChecks}
        details={details}
        setDetails={setDetails}
        review={review}
        setReview={setReview}
        score={score}
        setScore={setScore}
        message={message}
        pending={pending}
        onBack={() => setOpenId(null)}
        onReport={() => void report()}
        onRate={() => void rate()}
      />
    );
  }

  return (
    <div className="phone-scroll flex h-full min-h-0 flex-col gap-3 overflow-y-auto pb-2">
      <h2 className="text-[1.7rem] font-semibold tracking-tight">Bookings</h2>
      {list}
    </div>
  );
}

function MobileBookingScreen({
  booking,
  accountId,
  checks,
  setChecks,
  details,
  setDetails,
  review,
  setReview,
  score,
  setScore,
  message,
  pending,
  onBack,
  onReport,
  onRate,
}: {
  booking: BookingRecord;
  accountId: string;
  checks: Record<string, boolean>;
  setChecks: (update: (current: Record<string, boolean>) => Record<string, boolean>) => void;
  details: string;
  setDetails: (value: string) => void;
  review: string;
  setReview: (value: string) => void;
  score: number;
  setScore: (value: number) => void;
  message: string | null;
  pending: boolean;
  onBack: () => void;
  onReport: () => void;
  onRate: () => void;
}) {
  const chat = useBookingChat(booking.id);
  const paid = booking.paymentState === "paid";

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="shrink-0 border-b border-border bg-background pb-3">
        <button type="button" onClick={onBack} className="mb-2 text-sm font-medium">
          ← Bookings
        </button>
        <p className="text-xs font-semibold tracking-[0.14em] text-primary uppercase">{booking.office || "Office"}</p>
        <h2 className="text-xl font-semibold tracking-tight">
          {booking.branch || "Branch"} · {booking.serviceName || "Service"}
        </h2>
        <p className="text-sm text-muted-foreground">{booking.guideName}</p>
      </div>
      <div className="phone-scroll min-h-0 flex-1 overflow-y-auto py-3">
        {paid ? (
          <div className="flex flex-col gap-3">
            <section className="depth-card rounded-[1.4rem] bg-card p-3 ring-1 ring-foreground/10">
              <p className="mb-2 text-xs font-semibold tracking-[0.12em] text-primary uppercase">Checklist</p>
              <ul className="flex flex-col gap-1.5">
                {booking.checklist.map((item) => (
                  <li key={item.id}>
                    <label className="flex items-center gap-3 rounded-xl bg-secondary/80 px-3 py-2 text-sm leading-5">
                      <input
                        type="checkbox"
                        className="size-4 accent-primary"
                        checked={Boolean(checks[item.id])}
                        onChange={(event) => setChecks((current) => ({ ...current, [item.id]: event.target.checked }))}
                      />
                      {item.label}
                    </label>
                  </li>
                ))}
              </ul>
              <div className="mt-3 flex flex-wrap gap-2">
                {booking.claim ? (
                  <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold">
                    Report {booking.claim.status.replaceAll("_", " ")} · Rs {booking.claim.refundPkr}
                  </span>
                ) : null}
                {booking.rating ? <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold">Rated {booking.rating.score}/5</span> : null}
              </div>
            </section>
            {!booking.claim ? (
              <section className="depth-card flex flex-col gap-2 rounded-[1.4rem] bg-card p-3 ring-1 ring-foreground/10">
                <label className="text-sm font-medium" htmlFor="issue-mobile">
                  Report a checklist issue
                </label>
                <textarea
                  id="issue-mobile"
                  value={details}
                  onChange={(event) => setDetails(event.target.value)}
                  className="min-h-20 rounded-xl border border-input bg-transparent px-3 py-2 text-base"
                  placeholder="What did the counter ask for that was not on the list?"
                />
                <Button type="button" variant="outline" onClick={onReport} disabled={pending}>
                  Submit Rs 25 report
                </Button>
              </section>
            ) : null}
            {!booking.rating ? (
              <section className="depth-card flex flex-col gap-2 rounded-[1.4rem] bg-card p-3 ring-1 ring-foreground/10">
                <p className="text-sm font-medium">Rate the guide</p>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((value) => (
                    <button
                      key={value}
                      type="button"
                      aria-label={`${value} star`}
                      onClick={() => setScore(value)}
                      className={cn("grid size-10 place-items-center rounded-full", score === value ? "bg-primary text-primary-foreground" : "bg-secondary")}
                    >
                      {value}
                    </button>
                  ))}
                </div>
                <Input value={review} onChange={(event) => setReview(event.target.value)} placeholder="Optional note" className="h-11 bg-background text-base" />
                <Button type="button" variant="ink" onClick={onRate} disabled={pending}>
                  Save rating
                </Button>
              </section>
            ) : null}
            {message ? <p className="text-sm text-muted-foreground">{message}</p> : null}
            <section className="depth-card rounded-[1.4rem] bg-card p-3 ring-1 ring-foreground/10">
              <p className="mb-2 text-sm font-semibold">Chat with {booking.guideName}</p>
              <ChatMessages accountId={accountId} messages={chat.messages} />
            </section>
          </div>
        ) : (
          <p className="rounded-2xl bg-secondary px-4 py-5 text-sm leading-6">This booking is still waiting for payment. The checklist stays locked until Rs 50 is confirmed.</p>
        )}
      </div>
      {paid ? <ChatComposer booking={booking} {...chat} /> : null}
    </div>
  );
}
