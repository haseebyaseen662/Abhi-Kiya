"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { AccountProfile } from "@/lib/account";
import { publishVisit, requestWithdrawal } from "@/lib/app-actions";
import type { Earnings, OwnVisit } from "@/lib/app-types";
import type { CatalogCenter } from "@/lib/catalog";
import { createClient } from "@/lib/supabase/client";
import { visitedLabel } from "@/lib/time";
import { cn } from "@/lib/utils";

export function GuideHome({
  account,
  centers,
  visits,
  earnings,
  wide = false,
}: {
  account: AccountProfile;
  centers: CatalogCenter[];
  visits: OwnVisit[];
  earnings: Earnings;
  wide?: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [serviceId, setServiceId] = useState(centers.find((center) => center.id === account.centerId)?.services[0]?.id ?? centers[0]?.services[0]?.id ?? "");
  const [visitedAt, setVisitedAt] = useState("");
  const [tip, setTip] = useState("");
  const [items, setItems] = useState(["", "", ""]);
  const [note, setNote] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [amount, setAmount] = useState("40");
  const [method, setMethod] = useState("jazzcash");
  const [details, setDetails] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const services = centers.flatMap((center) => center.services.map((service) => ({ ...service, label: `${center.office} · ${center.branch} · ${service.name}` })));

  async function publish() {
    setPending(true);
    setMessage(null);
    let evidencePath: string | null = null;
    if (file) {
      const supabase = createClient();
      if (!supabase) {
        setMessage("File upload is not available yet.");
        setPending(false);
        return;
      }
      const safeName = file.name.replace(/[^\w.\-]+/g, "-").slice(0, 80);
      const path = `${account.id}/${crypto.randomUUID()}-${safeName}`;
      const uploaded = await supabase.storage.from("visit-evidence").upload(path, file, {
        upsert: false,
        contentType: file.type || "application/octet-stream",
      });
      if (uploaded.error) {
        setMessage("The evidence file could not be uploaded.");
        setPending(false);
        return;
      }
      evidencePath = path;
    }
    const result = await publishVisit({
      serviceId,
      visitedAt: new Date(visitedAt).toISOString(),
      tip,
      checklist: items,
      evidenceNote: note,
      evidencePath,
    });
    setMessage(result.ok ? "Visit published. Seekers can book it for Rs 50." : result.error);
    setPending(false);
    if (result.ok) {
      setOpen(false);
      router.refresh();
    }
  }

  async function withdraw() {
    setPending(true);
    const result = await requestWithdrawal(Number(amount), method, details);
    setMessage(result.ok ? "Withdrawal submitted." : result.error);
    setPending(false);
    if (result.ok) router.refresh();
  }

  return (
    <div className={cn("flex flex-col gap-4", wide && "gap-6")}>
      <h2 className={cn("font-semibold tracking-tight", wide ? "text-4xl" : "text-[1.7rem]")}>Guide home</h2>
      <p className="text-sm text-muted-foreground">{account.centerLabel ?? "Choose a service center when you log a visit."}</p>
      <div className={cn(wide ? "grid items-start gap-6 xl:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]" : "flex flex-col gap-4")}>
      <div className="flex flex-col gap-4">
      <div className="rounded-2xl bg-foreground p-4 text-background">
        <p className="text-sm text-background/70">Available to withdraw</p>
        <p className="text-3xl font-extrabold">Rs {earnings.availablePkr}</p>
        <p className="text-sm text-background/70">Earned Rs {earnings.earnedPkr} · reserved Rs {earnings.reservedPkr}</p>
      </div>
      <Button type="button" variant="ink" size="xl" onClick={() => setOpen((value) => !value)}>
        {open ? "Close visit form" : "Log a recent visit"}
      </Button>
      {open ? (
        <form
          className="flex flex-col gap-3 rounded-2xl bg-card p-4 ring-1 ring-foreground/10"
          onSubmit={(event) => {
            event.preventDefault();
            void publish();
          }}
        >
          <label className="text-sm font-medium" htmlFor="service">
            Service
          </label>
          <select id="service" value={serviceId} onChange={(event) => setServiceId(event.target.value)} className="h-11 rounded-lg border border-input bg-transparent px-2 text-base">
            {services.map((service) => (
              <option key={service.id} value={service.id}>
                {service.label}
              </option>
            ))}
          </select>
          <label className="text-sm font-medium" htmlFor="visited">
            Visit time
          </label>
          <Input id="visited" type="datetime-local" value={visitedAt} onChange={(event) => setVisitedAt(event.target.value)} className="h-11 text-base" required />
          <p className="text-xs text-muted-foreground">Use a time from the last 7 days.</p>
          <label className="text-sm font-medium" htmlFor="tip">
            Counter tip
          </label>
          <textarea id="tip" value={tip} onChange={(event) => setTip(event.target.value)} className="min-h-20 rounded-xl border border-input px-3 py-2 text-base" />
          <p className="text-sm font-medium">Checklist</p>
          {items.map((item, index) => (
            <Input
              key={index}
              value={item}
              onChange={(event) => setItems((current) => current.map((value, itemIndex) => (itemIndex === index ? event.target.value : value)))}
              placeholder={`Document ${index + 1}`}
              className="h-11 text-base"
            />
          ))}
          <Button type="button" variant="outline" onClick={() => setItems((current) => [...current, ""])}>
            Add checklist line
          </Button>
          <label className="text-sm font-medium" htmlFor="evidence-note">
            Evidence note
          </label>
          <textarea id="evidence-note" value={note} onChange={(event) => setNote(event.target.value)} className="min-h-20 rounded-xl border border-input px-3 py-2 text-base" />
          <label className="text-sm font-medium" htmlFor="evidence-file">
            Evidence file
          </label>
          <input id="evidence-file" type="file" accept="image/*,.pdf" onChange={(event) => setFile(event.target.files?.[0] ?? null)} className="text-sm" />
          <Button type="submit" variant="ink" size="xl" disabled={pending || !visitedAt}>
            {pending ? "Publishing…" : "Publish visit"}
          </Button>
        </form>
      ) : null}
      </div>
      <div className="flex flex-col gap-4">
      <section className="flex flex-col gap-3">
        <h3 className="text-base font-semibold">My visits</h3>
        {visits.length === 0 ? <p className="text-sm text-muted-foreground">No visits yet.</p> : null}
        <ul className="flex flex-col gap-2">
          {visits.map((visit) => (
            <li key={visit.id} className="rounded-2xl bg-card p-3 text-sm ring-1 ring-foreground/10">
              <p className="font-semibold">{visit.branch} · {visit.serviceName}</p>
              <p className="text-muted-foreground">{visit.status === "active" ? "Published" : "In review"} · {visitedLabel(visit.visitedAt)} · {visit.checklist.length} documents</p>
              {visit.evidencePath ? <p className="text-muted-foreground">Evidence attached</p> : null}
            </li>
          ))}
        </ul>
      </section>
      <section className="flex flex-col gap-3">
        <h3 className="text-base font-semibold">Transactions</h3>
        <ul className="flex flex-col gap-2">
          {earnings.lines.length === 0 ? <li className="text-sm text-muted-foreground">No transactions yet.</li> : null}
          {earnings.lines.map((line) => (
            <li key={line.id} className="flex items-center justify-between rounded-2xl bg-card px-3 py-2 text-sm ring-1 ring-foreground/10">
              <span>{line.title}</span>
              <span>{line.amountPkr > 0 ? `+Rs ${line.amountPkr}` : `-Rs ${Math.abs(line.amountPkr)}`}</span>
            </li>
          ))}
        </ul>
        <h3 className="text-base font-semibold">Withdraw</h3>
        <Input value={amount} onChange={(event) => setAmount(event.target.value)} inputMode="numeric" className="h-11 text-base" aria-label="Amount in rupees" />
        <select value={method} onChange={(event) => setMethod(event.target.value)} className="h-11 rounded-lg border border-input bg-transparent px-2 text-base" aria-label="Payout method">
          <option value="jazzcash">JazzCash</option>
          <option value="easypaisa">Easypaisa</option>
          <option value="bank">Bank</option>
        </select>
        <Input value={details} onChange={(event) => setDetails(event.target.value)} placeholder="Account number or IBAN" className="h-11 text-base" aria-label="Payout details" />
        <Button type="button" variant="outline" onClick={withdraw} disabled={pending}>
          Request withdrawal
        </Button>
      </section>
      </div>
      </div>
      {message ? <p className="text-sm text-muted-foreground">{message}</p> : null}
    </div>
  );
}
