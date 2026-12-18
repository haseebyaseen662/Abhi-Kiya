"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Bell,
  BookOpen,
  Building2,
  CalendarDays,
  Car,
  Flame,
  House,
  IdCard,
  MessageCircle,
  Search,
  Star,
  User,
  X,
  Zap,
  type LucideIcon,
} from "lucide-react";

import { AbhiKiyaLogo } from "@/components/brand/abhi-kiya-logo";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import type { AccountProfile } from "@/lib/account";
import { signOut } from "@/lib/auth-actions";
import type { OfficeChip } from "@/lib/catalog";
import { featuredVisit, guides, matchesQuery, notifications, type Visit } from "@/lib/content";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

const serviceIcons: Record<string, LucideIcon> = {
  NADRA: IdCard,
  LESCO: Zap,
  SNGPL: Flame,
  Passport: BookOpen,
  Excise: Car,
};

const tabs = [
  { id: "home", label: "Home", icon: House },
  { id: "bookings", label: "Bookings", icon: CalendarDays },
  { id: "chat", label: "Chat", icon: MessageCircle },
  { id: "account", label: "Account", icon: User },
] as const;

type TabId = (typeof tabs)[number]["id"];

const starterMessages = [
  { id: 1, from: "guide" as const, text: "The Gulberg desk took the neighbour’s meter number. The website does not mention it." },
  { id: 2, from: "seeker" as const, text: "Was a rent agreement enough, or did they ask for ownership?" },
  { id: 3, from: "guide" as const, text: "Rent agreement was enough, plus the landlord’s CNIC copy." },
];

export function Dashboard({
  heading = "p",
  chips,
  catalogSource = "local",
  account = null,
}: {
  heading?: "h1" | "p";
  chips: OfficeChip[];
  catalogSource?: "database" | "local";
  account?: AccountProfile | null;
}) {
  const Heading = heading;
  const reduce = useReducedMotion();
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<TabId>("home");
  const [selected, setSelected] = useState<Visit | null>(null);
  const [payingId, setPayingId] = useState<string | null>(null);
  const [payError, setPayError] = useState<string | null>(null);
  const [bellOpen, setBellOpen] = useState(false);
  const [unread, setUnread] = useState(true);
  const [messages, setMessages] = useState(starterMessages);
  const [draft, setDraft] = useState("");

  const featuredVisible = matchesQuery(query, [
    featuredVisit.name,
    featuredVisit.office,
    featuredVisit.branch,
    featuredVisit.service,
    "cnic",
    "verified today",
  ]);
  const visibleGuides = guides.filter((guide) =>
    matchesQuery(query, [guide.name, guide.office, guide.branch, guide.service, guide.initials]),
  );
  const activeChip = chips.find((chip) => chip.label.toLowerCase() === query.trim().toLowerCase());

  useEffect(() => {
    scrollerRef.current?.scrollTo({ top: 0 });
  }, [tab]);

  useEffect(() => {
    if (!selected) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setSelected(null);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected]);

  function selectOffice(label: string) {
    setQuery((current) => (current.trim().toLowerCase() === label.toLowerCase() ? "" : label));
  }

  function openBell() {
    setBellOpen((open) => !open);
    setUnread(false);
  }

  async function payForGuide(guide: Visit) {
    setPayingId(guide.id);
    setPayError(null);
    try {
      const response = await fetch("/api/payments/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          guideId: guide.id,
          guideName: guide.name,
          centerName: guide.branch,
          serviceName: guide.service,
        }),
      });
      const payload = (await response.json()) as { checkoutUrl?: string; error?: string };
      if (!response.ok || !payload.checkoutUrl) {
        setPayError(payload.error ?? "Payment could not be started. Please try again.");
        setPayingId(null);
        return;
      }
      window.location.assign(payload.checkoutUrl);
    } catch {
      setPayError("Payment could not be started. Please try again.");
      setPayingId(null);
    }
  }

  function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setMessages((current) => [...current, { id: current.length + 1, from: "seeker", text }]);
    setDraft("");
  }

  return (
    <div className="relative flex h-full min-h-0 flex-col bg-background text-foreground">
      <header className="relative z-20 flex items-center justify-between gap-3 px-4 pt-3 pb-2">
        <Link href="/" aria-label="Abhi Kiya, back to website" className="shrink-0 rounded-md">
          <AbhiKiyaLogo size="app" />
        </Link>
        <button
          type="button"
          aria-label={unread ? "Notifications, new" : "Notifications"}
          aria-expanded={bellOpen}
          onClick={openBell}
          className="relative grid size-11 place-items-center rounded-full border-2 border-foreground/80 bg-card text-foreground"
        >
          <Bell strokeWidth={2} className="size-5" />
          {unread ? <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-primary" /> : null}
        </button>
      </header>

      <div
        ref={scrollerRef}
        className={cn(
          "phone-scroll relative z-10 min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-2 pb-4",
          selected && "overflow-hidden",
        )}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={tab}
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="flex flex-col gap-4"
          >
            {tab === "home" ? (
              <HomeTab
                heading={Heading}
                query={query}
                onQuery={setQuery}
                featuredVisible={featuredVisible}
                guides={visibleGuides}
                chips={chips}
                catalogSource={catalogSource}
                activeChip={activeChip}
                onOffice={selectOffice}
                onOpen={setSelected}
              />
            ) : null}
            {tab === "bookings" ? <BookingsTab onOpen={setSelected} /> : null}
            {tab === "chat" ? (
              <ChatThread messages={messages} />
            ) : null}
            {tab === "account" ? <AccountTab account={account} /> : null}
          </motion.div>
        </AnimatePresence>
      </div>

      {tab === "chat" ? (
        <form onSubmit={sendMessage} className="relative z-20 flex items-center gap-2 px-4 pb-2">
          <label className="sr-only" htmlFor="chat-draft">
            Message Ayesha K.
          </label>
          <Input
            id="chat-draft"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Ask about the Gulberg desk"
            className="h-11 bg-card"
          />
          <Button type="submit" variant="ink" size="lg">
            Send
          </Button>
        </form>
      ) : null}

      <div className="relative z-20">
        <p className="bg-secondary py-2.5 text-center text-[13px] font-semibold text-primary">
          Rs 25 refund protection on every booking
        </p>
        <div className="px-3 pt-2 pb-3">
          <nav aria-label="App" className="grid grid-cols-4 rounded-[1.6rem] bg-foreground px-1 py-1.5 text-background">
            {tabs.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={active ? "page" : undefined}
                  onClick={() => {
                    setTab(item.id);
                    setBellOpen(false);
                  }}
                  className={cn(
                    "flex flex-col items-center gap-1 rounded-2xl py-2 text-[11px] font-medium",
                    active ? "text-primary" : "text-background/70",
                  )}
                >
                  <Icon strokeWidth={2} className="size-5" />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      <AnimatePresence>
        {bellOpen ? (
          <motion.div key="bell" className="absolute inset-0 z-30" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <button type="button" className="absolute inset-0" aria-label="Close notifications" onClick={() => setBellOpen(false)} />
            <motion.div
              role="dialog"
              aria-label="Notifications"
              initial={reduce ? false : { y: -8, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={reduce ? undefined : { y: -8, opacity: 0 }}
              className="absolute top-16 right-4 w-[min(18rem,calc(100%-2rem))] rounded-2xl bg-card p-3 shadow-[0_16px_40px_-24px_rgba(20,21,24,0.6)] ring-1 ring-foreground/10"
            >
              <ul className="flex flex-col gap-3">
                {notifications.map((item) => (
                  <li key={item.id} className="flex flex-col gap-0.5">
                    <p className="text-sm font-semibold">{item.title}</p>
                    <p className="text-sm leading-5 text-muted-foreground">{item.body}</p>
                  </li>
                ))}
              </ul>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <AnimatePresence>
        {selected ? (
          <GuideSheet
            key={selected.id}
            guide={selected}
            unlocked={false}
            reduce={Boolean(reduce)}
            onClose={() => setSelected(null)}
            paying={payingId === selected.id}
            payError={payError}
            onPay={() => payForGuide(selected)}
          />
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function HomeTab({
  heading: Heading,
  query,
  onQuery,
  featuredVisible,
  guides: visibleGuides,
  chips,
  catalogSource,
  activeChip,
  onOffice,
  onOpen,
}: {
  heading: "h1" | "p";
  query: string;
  onQuery: (value: string) => void;
  featuredVisible: boolean;
  guides: Visit[];
  chips: OfficeChip[];
  catalogSource: "database" | "local";
  activeChip?: OfficeChip;
  onOffice: (label: string) => void;
  onOpen: (guide: Visit) => void;
}) {
  const serviceHit = chips.some((chip) => matchesQuery(query, [chip.label, chip.office, ...chip.keywords]));
  const officeLabels = chips.length > 0 ? chips.map((chip) => chip.label).join(", ") : "NADRA, LESCO, SNGPL, Passport, or Excise";

  return (
    <>
      <Heading className="text-[1.7rem] font-semibold tracking-tight">Walk in ready.</Heading>
      <div className="flex flex-col gap-1">
        <label className="sr-only" htmlFor="app-search">
          Search service centers and guides
        </label>
        <InputGroup className="h-12 rounded-2xl bg-card">
          <InputGroupInput
            id="app-search"
            value={query}
            onChange={(event) => onQuery(event.target.value)}
            placeholder="Search NADRA, LESCO, CNIC, Passport..."
            className="h-12 text-base"
            type="search"
          />
          <InputGroupAddon align="inline-end">
            <Search strokeWidth={2} />
          </InputGroupAddon>
        </InputGroup>
        <p className="sr-only" aria-live="polite">
          {visibleGuides.length} guides
        </p>
      </div>

      {featuredVisible ? (
        <button
          type="button"
          onClick={() => onOpen(featuredVisit)}
          className="flex w-full items-center gap-4 rounded-2xl bg-foreground p-4 text-left text-background"
        >
          <span className="flex min-w-0 flex-1 flex-col gap-2">
            <Badge className="w-fit">Verified Today</Badge>
            <span className="text-[15px] font-semibold leading-snug">
              {featuredVisit.branch} • {featuredVisit.service}
            </span>
            <span className="text-sm text-background/70">
              Visited {featuredVisit.visited} • {featuredVisit.checklist.length} docs • Rs 50
            </span>
          </span>
          <span className="grid size-12 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
            <ArrowRight strokeWidth={2} />
          </span>
        </button>
      ) : null}

      <section className="flex flex-col gap-3" data-catalog-source={catalogSource}>
        <h2 className="text-base font-semibold">Service Centers</h2>
        <div className="grid grid-cols-4 gap-2">
          {chips.map((chip) => {
            const Icon = serviceIcons[chip.office] ?? Building2;
            const dimmed = query.trim().length > 0 && !matchesQuery(query, [chip.label, chip.office, ...chip.keywords]);
            const pressed = activeChip?.id === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                aria-pressed={pressed}
                onClick={() => onOffice(chip.label)}
                className={cn(
                  "flex flex-col items-center gap-2 rounded-2xl bg-card px-1 py-3 ring-1 ring-foreground/10",
                  dimmed && "opacity-40",
                  pressed && "ring-2 ring-primary",
                )}
              >
                <span className="grid size-11 place-items-center rounded-full bg-secondary">
                  <Icon strokeWidth={2} className="size-5" />
                </span>
                <span className="text-[11px] font-medium">{chip.label}</span>
                {pressed ? null : <span className="sr-only">{`${chip.branch}. ${chip.serviceNames.join(", ")}`}</span>}
              </button>
            );
          })}
        </div>
        {activeChip ? (
          <p className="text-sm text-muted-foreground">
            {activeChip.branch} · {activeChip.serviceNames.join(", ")}
          </p>
        ) : null}
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-base font-semibold">Recently Verified Guides</h2>
        {visibleGuides.length > 0 ? (
          <ul className="flex flex-col gap-3">
            {visibleGuides.map((guide) => (
              <li key={guide.id}>
                <GuideCard guide={guide} onOpen={onOpen} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-2xl bg-secondary px-4 py-5 text-center text-sm">
            {serviceHit
              ? `No verified guide for ${query.trim()} yet.`
              : `Nothing matches “${query.trim()}”. Try ${officeLabels}.`}
          </p>
        )}
      </section>
    </>
  );
}

function GuideCard({ guide, onOpen }: { guide: Visit; onOpen: (guide: Visit) => void }) {
  return (
    <button
      type="button"
      onClick={() => onOpen(guide)}
      className="flex w-full items-center gap-3 rounded-2xl bg-card p-3 text-left ring-1 ring-foreground/10"
    >
      <Avatar size="lg">
        <AvatarFallback>{guide.initials}</AvatarFallback>
      </Avatar>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-sm font-semibold">
          {guide.name} <span className="font-medium text-primary">• Verified</span>
        </span>
        <span className="text-sm leading-5 text-foreground/80">
          {guide.branch} — {guide.service}
        </span>
        <span className="flex items-center gap-1 text-xs text-muted-foreground">
          {guide.visited}
          <Star className="size-3.5 fill-primary text-primary" strokeWidth={2} />
          {guide.rating.toFixed(1)}
        </span>
      </span>
      <Badge>Rs 50</Badge>
    </button>
  );
}

function BookingsTab({ onOpen }: { onOpen: (guide: Visit) => void }) {
  return (
    <div className="flex flex-col gap-3">
      <h2 className="text-[1.7rem] font-semibold tracking-tight">Bookings</h2>
      <p className="text-sm leading-6 text-muted-foreground">Preview bookings. Nothing here has been charged.</p>
      <button type="button" onClick={() => onOpen(guides[0])} className="flex flex-col gap-2 rounded-2xl bg-card p-4 text-left ring-1 ring-foreground/10">
        <Badge variant="secondary" className="w-fit">Checklist ready</Badge>
        <span className="font-semibold">LESCO Gulberg — New Meter</span>
        <span className="text-sm text-muted-foreground">Ayesha K. · visited 45m ago · Rs 50</span>
      </button>
      <button type="button" onClick={() => onOpen(guides[1])} className="flex flex-col gap-2 rounded-2xl bg-card p-4 text-left ring-1 ring-foreground/10">
        <Badge variant="secondary" className="w-fit">Refund protection</Badge>
        <span className="font-semibold">SNGPL Egerton Rd — Name Transfer</span>
        <span className="text-sm text-muted-foreground">Usman R. · visited 2h ago · Rs 25 back if the list is wrong</span>
      </button>
    </div>
  );
}

function ChatThread({ messages }: { messages: { id: number; from: "guide" | "seeker"; text: string }[] }) {
  return (
    <div className="flex flex-col gap-3">
      <h2 className="text-[1.7rem] font-semibold tracking-tight">Chat</h2>
      <p className="text-sm text-muted-foreground">Ayesha K. · LESCO Gulberg · New Meter</p>
      <ul className="flex flex-col gap-2">
        {messages.map((message) => (
          <li
            key={message.id}
            className={cn(
              "max-w-[85%] rounded-2xl px-3 py-2 text-sm leading-5",
              message.from === "guide" ? "bg-secondary text-foreground" : "self-end bg-foreground text-background",
            )}
          >
            {message.text}
          </li>
        ))}
      </ul>
    </div>
  );
}

function accountInitials(name: string) {
  const letters = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
  return letters || "A";
}

function roleLabel(role: AccountProfile["role"]) {
  if (role === "guide") return "Guide";
  if (role === "seeker") return "Seeker";
  return "Member";
}

function AccountTab({ account }: { account: AccountProfile | null }) {
  return (
    <div className="flex flex-col gap-4" data-account-role={account?.role ?? "guest"}>
      <h2 className="text-[1.7rem] font-semibold tracking-tight">Account</h2>
      <div className="flex items-center gap-3 rounded-2xl bg-card p-4 ring-1 ring-foreground/10">
        <Avatar size="lg">
          <AvatarFallback>{account ? accountInitials(account.displayName) : "G"}</AvatarFallback>
        </Avatar>
        <div>
          <p className="font-semibold">{account ? account.displayName : "Guest seeker"}</p>
          <p className="text-sm text-muted-foreground">
            {account ? `${roleLabel(account.role)} · ${account.city}` : site.city}
          </p>
          {account?.phone ? <p className="text-sm text-muted-foreground">{account.phone}</p> : null}
        </div>
      </div>
      {account ? (
        <form action={signOut}>
          <Button type="submit" variant="outline" className="h-11 w-full">
            Log out
          </Button>
        </form>
      ) : null}
      <p className="text-sm leading-6 text-muted-foreground">
        {account
          ? "You are signed in. A live booking is Rs 50, paid with JazzCash, Easypaisa, Raast, or a debit card."
          : "You are browsing as a guest. Log in to use your seeker or guide account. A live booking is Rs 50, paid with JazzCash, Easypaisa, Raast, or a debit card."}
      </p>
      <nav className="flex flex-col gap-2 text-sm font-medium" aria-label="Account">
        {account ? null : (
          <>
            <Link href="/login" className="rounded-xl bg-card px-4 py-3 ring-1 ring-foreground/10">
              Log in
            </Link>
            <Link href="/register" className="rounded-xl bg-card px-4 py-3 ring-1 ring-foreground/10">
              Register
            </Link>
          </>
        )}
        <Link href="/" className="rounded-xl bg-card px-4 py-3 ring-1 ring-foreground/10">
          ← Back to Website
        </Link>
        <Link href="/privacy" className="rounded-xl bg-card px-4 py-3 ring-1 ring-foreground/10">
          Privacy
        </Link>
        <Link href="/refund-policy" className="rounded-xl bg-card px-4 py-3 ring-1 ring-foreground/10">
          Refund policy
        </Link>
        <Link href="/terms" className="rounded-xl bg-card px-4 py-3 ring-1 ring-foreground/10">
          Terms
        </Link>
      </nav>
      <p className="text-xs text-muted-foreground">{site.company}</p>
    </div>
  );
}

function GuideSheet({
  guide,
  unlocked,
  reduce,
  onClose,
  paying,
  payError,
  onPay,
}: {
  guide: Visit;
  unlocked: boolean;
  reduce: boolean;
  paying: boolean;
  payError: string | null;
  onClose: () => void;
  onPay: () => void;
}) {
  const Icon = serviceIcons[guide.office] ?? Building2;

  return (
    <motion.div className="absolute inset-0 z-40" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <button type="button" className="absolute inset-0 bg-foreground/40" aria-label="Close details" onClick={onClose} />
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="guide-title"
        initial={reduce ? false : { y: "100%" }}
        animate={{ y: 0 }}
        exit={reduce ? undefined : { y: "100%" }}
        transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 38 }}
        className="phone-scroll absolute inset-x-0 bottom-0 z-10 flex max-h-[86%] flex-col overflow-hidden rounded-t-3xl bg-background"
      >
        <div className="phone-scroll flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pt-3 pb-4">
        <div className="mx-auto h-1.5 w-12 shrink-0 rounded-full bg-border" />
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <Avatar size="lg">
              <AvatarFallback>{guide.initials}</AvatarFallback>
            </Avatar>
            <div>
              <h2 id="guide-title" className="text-lg font-bold">
                {guide.name}
              </h2>
              <p className="text-sm text-primary">Verified · {guide.office}</p>
            </div>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="grid size-9 place-items-center rounded-full bg-secondary">
            <X strokeWidth={2} className="size-4" />
          </button>
        </div>
        <dl className="grid grid-cols-2 gap-3 text-sm">
          <div className="flex flex-col gap-1 rounded-2xl bg-secondary p-3">
            <dt className="text-muted-foreground">Branch</dt>
            <dd className="font-semibold">{guide.branch}</dd>
          </div>
          <div className="flex flex-col gap-1 rounded-2xl bg-secondary p-3">
            <dt className="text-muted-foreground">Service</dt>
            <dd className="font-semibold">{guide.service}</dd>
          </div>
          <div className="flex flex-col gap-1 rounded-2xl bg-secondary p-3">
            <dt className="text-muted-foreground">Visited</dt>
            <dd className="font-semibold">{guide.visited}</dd>
          </div>
          <div className="flex flex-col gap-1 rounded-2xl bg-secondary p-3">
            <dt className="text-muted-foreground">Rating</dt>
            <dd className="flex items-center gap-1 font-semibold">
              <Star className="size-3.5 fill-primary text-primary" strokeWidth={2} />
              {guide.rating.toFixed(1)}
            </dd>
          </div>
        </dl>
        <div className="flex items-center gap-2 text-sm font-medium">
          <span className="grid size-8 place-items-center rounded-full bg-secondary">
            <Icon strokeWidth={2} className="size-4" />
          </span>
          Locked checklist preview · {guide.checklist.length} documents
        </div>
        {unlocked ? (
          <div className="flex flex-col gap-2">
            <Badge className="w-fit">Preview unlocked</Badge>
            <p className="text-sm leading-6 text-muted-foreground">{guide.tip}</p>
            <ol className="flex list-decimal flex-col gap-2 pl-5 text-sm leading-6">
              {guide.checklist.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ol>
            <p className="text-sm leading-6 text-muted-foreground">This checklist is open for this booking.</p>
          </div>
        ) : (
          <ul className="flex flex-col gap-2" aria-hidden="true">
            {guide.checklist.map((item) => (
              <li key={item} className="h-9 rounded-xl bg-secondary" />
            ))}
          </ul>
        )}
        </div>
        <div className="flex shrink-0 flex-col gap-3 bg-foreground p-4 text-background">
          <p className="text-sm text-background/70">Unlock for Rs 50</p>
          <p className="text-3xl font-extrabold tracking-tight">Rs 50</p>
          <p className="text-sm leading-5 text-background/75">Rs 40 to the guide · Rs 10 platform · Rs 25 refund protection</p>
          {payError ? <p className="text-sm text-secondary">{payError}</p> : null}
          {unlocked ? null : (
            <Button type="button" variant="secondary" size="xl" onClick={onPay} disabled={paying}>
              {paying ? "Starting secure checkout…" : "Unlock for Rs 50"}
            </Button>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
