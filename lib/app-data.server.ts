import "server-only";

import type { AccountProfile } from "@/lib/account";
import { getAccount } from "@/lib/account.server";
import type {
  AppNotification,
  AppSnapshot,
  BookingRecord,
  ChatMessage,
  ChecklistItem,
  Earnings,
  OwnVisit,
  PublicVisit,
} from "@/lib/app-types";
import { parseChecklistShare } from "@/lib/checklist-message";
import { fetchCatalog } from "@/lib/catalog.server";
import { isPendingBookingVisible } from "@/lib/pending-booking";
import { createClient } from "@/lib/supabase/server";

const emptyEarnings: Earnings = { earnedPkr: 0, reservedPkr: 0, availablePkr: 0, lines: [] };

export async function loadAppSnapshot(): Promise<AppSnapshot> {
  const [account, catalog] = await Promise.all([getAccount(), fetchCatalog()]);
  const supabase = await createClient();
  if (!supabase) {
    return {
      account,
      centers: catalog.centers,
      visits: [],
      bookings: [],
      ownVisits: [],
      notifications: [],
      earnings: emptyEarnings,
    };
  }

  const guideView = account?.role === "guide";
  const visits = await loadPublicVisits(supabase);
  const [bookings, ownVisits, notifications, earnings] = await Promise.all([
    loadBookings(supabase, visits, account),
    account?.guideEnabled ? loadOwnVisits(supabase, account.id, catalog.centers) : Promise.resolve([]),
    account ? loadNotifications(supabase) : Promise.resolve([]),
    account?.guideEnabled ? loadEarnings(supabase, account.id) : Promise.resolve(emptyEarnings),
  ]);

  return {
    account,
    centers: catalog.centers,
    visits,
    bookings: filterBookingsForView(bookings, account, guideView),
    ownVisits: guideView ? ownVisits : [],
    notifications,
    earnings: guideView ? earnings : emptyEarnings,
  };
}

type Client = NonNullable<Awaited<ReturnType<typeof createClient>>>;

function filterBookingsForView(bookings: BookingRecord[], account: AccountProfile | null, guideView: boolean) {
  if (!account) return [];
  return bookings.filter((booking) => {
    if (!isPendingBookingVisible(booking.paymentState, booking.createdAt) && booking.paymentState !== "paid") {
      return false;
    }
    if (guideView) return booking.guideId === account.id && booking.paymentState === "paid";
    return booking.seekerId === account.id;
  });
}

async function loadPublicVisits(supabase: Client): Promise<PublicVisit[]> {
  const { data, error } = await supabase
    .from("public_guide_visits")
    .select("id, guide_id, guide_name, city, service_name, office, branch, visited_at, checklist_count, rating, rating_count")
    .order("visited_at", { ascending: false });
  if (error || !data) return [];
  return data.map((row) => ({
    id: row.id,
    guideId: row.guide_id,
    guideName: row.guide_name,
    office: row.office,
    branch: row.branch,
    city: row.city,
    serviceName: row.service_name,
    visitedAt: row.visited_at,
    rating: Number(row.rating ?? 0),
    ratingCount: row.rating_count ?? 0,
    checklistCount: row.checklist_count ?? 0,
  }));
}

async function loadBookings(supabase: Client, visits: PublicVisit[], account: AccountProfile | null): Promise<BookingRecord[]> {
  const { data, error } = await supabase
    .from("bookings")
    .select("id, visit_id, seeker_id, payment_state, paid_at, amount_pkr, guide_share_pkr, created_at, payment_tracker")
    .order("created_at", { ascending: false });
  if (error || !data) return [];

  const visitIds = [...new Set(data.map((row) => row.visit_id))];
  const bookingIds = data.map((row) => row.id);
  const [visitRows, items, ratings, claims] = await Promise.all([
    visitIds.length
      ? supabase.from("guide_visits").select("id, guide_id, visited_at, tip, service_id, status").in("id", visitIds)
      : Promise.resolve({ data: [] as { id: string; guide_id: string; visited_at: string; tip: string; service_id: string; status: string }[] }),
    bookingIds.length
      ? supabase.from("checklist_items").select("id, visit_id, label, position").in("visit_id", visitIds)
      : Promise.resolve({ data: [] as { id: string; visit_id: string; label: string; position: number }[] }),
    bookingIds.length
      ? supabase.from("ratings").select("booking_id, score, review").in("booking_id", bookingIds)
      : Promise.resolve({ data: [] as { booking_id: string; score: number; review: string }[] }),
    bookingIds.length
      ? supabase.from("protection_claims").select("booking_id, status, details, refund_pkr").in("booking_id", bookingIds)
      : Promise.resolve({ data: [] as { booking_id: string; status: string; details: string; refund_pkr: number }[] }),
  ]);

  const visitById = new Map((visitRows.data ?? []).map((row) => [row.id, row]));
  const publicById = new Map(visits.map((visit) => [visit.id, visit]));
  const itemsByVisit = new Map<string, ChecklistItem[]>();
  for (const item of items.data ?? []) {
    const list = itemsByVisit.get(item.visit_id) ?? [];
    list.push({ id: item.id, label: item.label, position: item.position });
    itemsByVisit.set(item.visit_id, list);
  }
  const ratingByBooking = new Map((ratings.data ?? []).map((row) => [row.booking_id, row]));
  const claimByBooking = new Map((claims.data ?? []).map((row) => [row.booking_id, row]));

  return data.map((row) => {
    const visit = visitById.get(row.visit_id);
    const published = publicById.get(row.visit_id);
    const unlocked = row.payment_state === "paid";
    return {
      id: row.id,
      visitId: row.visit_id,
      seekerId: row.seeker_id,
      paymentState: row.payment_state,
      paidAt: row.paid_at,
      amountPkr: row.amount_pkr,
      guideSharePkr: row.guide_share_pkr,
      createdAt: row.created_at,
      tracker: row.payment_tracker,
      office: published?.office ?? "",
      branch: published?.branch ?? "",
      serviceName: published?.serviceName ?? "",
      guideName: published?.guideName ?? (account?.guideEnabled ? account.displayName : "Guide"),
      guideId: visit?.guide_id ?? published?.guideId ?? "",
      visitedAt: visit?.visited_at ?? published?.visitedAt ?? row.created_at,
      tip: unlocked ? (visit?.tip ?? "") : "",
      checklist: unlocked ? (itemsByVisit.get(row.visit_id) ?? []).sort((a, b) => a.position - b.position) : [],
      rating: ratingByBooking.get(row.id)
        ? { score: ratingByBooking.get(row.id)!.score, review: ratingByBooking.get(row.id)!.review }
        : null,
      claim: claimByBooking.get(row.id)
        ? {
            status: claimByBooking.get(row.id)!.status,
            details: claimByBooking.get(row.id)!.details,
            refundPkr: claimByBooking.get(row.id)!.refund_pkr,
          }
        : null,
    };
  });
}

async function loadOwnVisits(supabase: Client, guideId: string, centers: AppSnapshot["centers"]): Promise<OwnVisit[]> {
  const { data, error } = await supabase
    .from("guide_visits")
    .select("id, service_id, visited_at, tip, status, evidence_note, evidence_path")
    .eq("guide_id", guideId)
    .order("visited_at", { ascending: false });
  if (error || !data) return [];
  const ids = data.map((row) => row.id);
  const { data: items } = ids.length
    ? await supabase.from("checklist_items").select("id, visit_id, label, position").in("visit_id", ids)
    : { data: [] as { id: string; visit_id: string; label: string; position: number }[] };
  const serviceById = new Map(centers.flatMap((center) => center.services.map((service) => [service.id, { service, center }])));
  const itemsByVisit = new Map<string, ChecklistItem[]>();
  for (const item of items ?? []) {
    const list = itemsByVisit.get(item.visit_id) ?? [];
    list.push({ id: item.id, label: item.label, position: item.position });
    itemsByVisit.set(item.visit_id, list);
  }
  return data.map((row) => {
    const match = serviceById.get(row.service_id);
    return {
      id: row.id,
      serviceId: row.service_id,
      serviceName: match?.service.name ?? "Service",
      office: match?.center.office ?? "",
      branch: match?.center.branch ?? "",
      visitedAt: row.visited_at,
      tip: row.tip,
      status: row.status,
      evidenceNote: row.evidence_note,
      evidencePath: row.evidence_path,
      checklist: (itemsByVisit.get(row.id) ?? []).sort((a, b) => a.position - b.position),
    };
  });
}

async function loadNotifications(supabase: Client): Promise<AppNotification[]> {
  const { data, error } = await supabase
    .from("notifications")
    .select("id, title, body, read_at, created_at")
    .order("created_at", { ascending: false })
    .limit(20);
  if (error || !data) return [];
  return data.map((row) => ({
    id: row.id,
    title: row.title,
    body: row.body,
    readAt: row.read_at,
    createdAt: row.created_at,
  }));
}

async function loadEarnings(supabase: Client, guideId: string): Promise<Earnings> {
  const [{ data: bookings }, { data: withdrawals }, { data: claims }] = await Promise.all([
    supabase.from("bookings").select("id, guide_share_pkr, payment_state, created_at, visit_id").eq("payment_state", "paid"),
    supabase.from("withdrawal_requests").select("id, amount_pkr, status, created_at, payout_method").eq("guide_id", guideId),
    supabase.from("protection_claims").select("id, refund_pkr, status, created_at, booking_id"),
  ]);

  const { data: visits } = await supabase.from("guide_visits").select("id").eq("guide_id", guideId);
  const ownVisitIds = new Set((visits ?? []).map((row) => row.id));
  const ownBookings = (bookings ?? []).filter((row) => ownVisitIds.has(row.visit_id));
  const ownBookingIds = new Set(ownBookings.map((row) => row.id));
  const ownClaims = (claims ?? []).filter((row) => ownBookingIds.has(row.booking_id) && (row.status === "approved" || row.status === "paid"));
  const reservedWithdrawals = (withdrawals ?? []).filter((row) => row.status !== "rejected");

  const earnedPkr = ownBookings.reduce((sum, row) => sum + row.guide_share_pkr, 0);
  const reservedPkr =
    ownClaims.reduce((sum, row) => sum + row.refund_pkr, 0) +
    reservedWithdrawals.reduce((sum, row) => sum + row.amount_pkr, 0);

  const lines: Earnings["lines"] = [
    ...ownBookings.map((row) => ({
      id: row.id,
      kind: "booking" as const,
      title: "Checklist unlocked",
      amountPkr: row.guide_share_pkr,
      status: "paid",
      createdAt: row.created_at,
    })),
    ...(withdrawals ?? []).map((row) => ({
      id: row.id,
      kind: "withdrawal" as const,
      title: `Withdrawal · ${row.payout_method}`,
      amountPkr: -row.amount_pkr,
      status: row.status,
      createdAt: row.created_at,
    })),
    ...ownClaims.map((row) => ({
      id: row.id,
      kind: "claim" as const,
      title: "Checklist issue",
      amountPkr: -row.refund_pkr,
      status: row.status,
      createdAt: row.created_at,
    })),
  ].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return {
    earnedPkr,
    reservedPkr,
    availablePkr: Math.max(0, earnedPkr - reservedPkr),
    lines,
  };
}

export function mapChatMessage(row: {
  id: string;
  booking_id: string;
  sender_id: string;
  body: string;
  created_at: string;
  kind?: string | null;
  checklist_payload?: unknown;
}): ChatMessage {
  const checklist = parseChecklistShare(row.body, row.checklist_payload);
  return {
    id: row.id,
    bookingId: row.booking_id,
    senderId: row.sender_id,
    body: row.body,
    createdAt: row.created_at,
    kind: checklist ? "checklist" : "text",
    checklist,
  };
}

export async function loadThread(bookingId: string) {
  const supabase = await createClient();
  if (!supabase) return [];
  const extended = await supabase
    .from("chat_messages")
    .select("id, booking_id, sender_id, body, created_at, kind, checklist_payload")
    .eq("booking_id", bookingId)
    .order("created_at", { ascending: true });
  const result = extended.error
    ? await supabase
        .from("chat_messages")
        .select("id, booking_id, sender_id, body, created_at")
        .eq("booking_id", bookingId)
        .order("created_at", { ascending: true })
    : extended;
  if (result.error || !result.data) return [];
  return result.data.map((row) => mapChatMessage(row));
}
