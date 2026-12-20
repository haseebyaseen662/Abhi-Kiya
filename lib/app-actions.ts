"use server";

import { revalidatePath } from "next/cache";

import { checklistAdTitle, encodeChecklistBody, type ChecklistShare } from "@/lib/checklist-message";
import { isStalePendingBooking } from "@/lib/pending-booking";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export type ActionResult = { ok: true; id?: string } | { ok: false; error: string; duplicate?: boolean };

export type OwnBooking = {
  id: string;
  paymentState: string;
  tracker: string | null;
};

function friendly(error: { message?: string } | null, fallback: string) {
  const message = error?.message ?? "";
  if (message.includes("Visit time")) return "The visit time has to be within the last 7 days.";
  if (message.includes("checklist")) return "Add between 1 and 30 checklist lines, each at least 2 characters.";
  if (message.includes("Guide account")) return "A guide account is required.";
  if (message.includes("cannot be published")) return "This visit cannot be published yet.";
  if (message.includes("WITHDRAWAL_BALANCE")) return "That amount is more than the available balance.";
  if (message.includes("INVALID_WITHDRAWAL")) return "Check the amount, method, and payout details.";
  if (message.includes("GUIDE_ACCOUNT")) return "A guide account is required.";
  return fallback;
}

async function userId() {
  const supabase = await createClient();
  if (!supabase) return { supabase: null, id: null };
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims.sub) return { supabase, id: null };
  return { supabase, id: data.claims.sub };
}

export async function findOwnBooking(visitId: string): Promise<{ ok: true; booking: OwnBooking | null } | { ok: false; error: string }> {
  const { supabase, id } = await userId();
  if (!supabase || !id) return { ok: false, error: "Log in as a seeker before unlocking a checklist." };
  const { data, error } = await supabase
    .from("bookings")
    .select("id, payment_state, payment_tracker, created_at")
    .eq("seeker_id", id)
    .eq("visit_id", visitId)
    .order("created_at", { ascending: false });
  if (error) return { ok: false, error: "A seeker account is needed to book this checklist." };
  const rows = data ?? [];
  const paid = rows.find((item) => item.payment_state.toLowerCase() === "paid");
  if (paid) return { ok: true, booking: { id: paid.id, paymentState: paid.payment_state, tracker: paid.payment_tracker } };
  const row = rows[0];
  if (!row) return { ok: true, booking: null };
  if (isStalePendingBooking(row.payment_state, row.created_at)) {
    return { ok: true, booking: { id: row.id, paymentState: "pending", tracker: null } };
  }
  return { ok: true, booking: { id: row.id, paymentState: row.payment_state, tracker: row.payment_tracker } };
}

export async function savePendingBooking(visitId: string, tracker: string): Promise<ActionResult> {
  const { supabase, id } = await userId();
  if (!supabase || !id) return { ok: false, error: "Log in as a seeker before unlocking a checklist." };
  const { error } = await supabase.from("bookings").insert({
    seeker_id: id,
    visit_id: visitId,
    payment_state: "pending",
    payment_tracker: tracker,
    amount_pkr: 50,
    guide_share_pkr: 40,
    platform_fee_pkr: 10,
    protection_pkr: 25,
  });
  if (error) {
    if (error.message.toLowerCase().includes("duplicate") || error.code === "23505") {
      return { ok: false, error: "A booking for this visit already exists.", duplicate: true };
    }
    return { ok: false, error: "A seeker account is needed to book this checklist." };
  }
  return { ok: true };
}

export async function replacePendingTracker(bookingId: string, tracker: string): Promise<ActionResult> {
  const { supabase, id } = await userId();
  if (!id) return { ok: false, error: "Log in as a seeker before unlocking a checklist." };
  const admin = createAdminClient();
  const client = admin ?? supabase;
  if (!client) return { ok: false, error: "Payment checkout could not be started. Please try again." };
  const { data, error } = await client
    .from("bookings")
    .update({ payment_tracker: tracker, updated_at: new Date().toISOString() })
    .eq("id", bookingId)
    .eq("seeker_id", id)
    .eq("payment_state", "pending")
    .select("id");
  if (error || !data?.length) return { ok: false, error: "Payment checkout could not be started. Please try again." };
  return { ok: true, id: data[0].id };
}

export async function reportChecklistIssue(bookingId: string, details: string): Promise<ActionResult> {
  const text = details.trim();
  if (text.length < 10 || text.length > 2000) {
    return { ok: false, error: "Describe the checklist issue in at least 10 characters." };
  }
  const { supabase, id } = await userId();
  if (!supabase || !id) return { ok: false, error: "Log in to report a checklist issue." };
  const { error } = await supabase.from("protection_claims").insert({
    booking_id: bookingId,
    seeker_id: id,
    details: text,
    claim_type: "checklist_issue",
    status: "submitted",
    refund_pkr: 25,
  });
  if (error) return { ok: false, error: "This booking already has a checklist report, or it is not paid yet." };
  revalidatePath("/app");
  return { ok: true };
}

export async function rateBooking(bookingId: string, score: number, review: string): Promise<ActionResult> {
  if (!Number.isInteger(score) || score < 1 || score > 5) return { ok: false, error: "Choose a rating from 1 to 5." };
  const text = review.trim();
  if (text.length > 1000) return { ok: false, error: "Keep the review under 1000 characters." };
  const { supabase, id } = await userId();
  if (!supabase || !id) return { ok: false, error: "Log in to rate this guide." };
  const { error } = await supabase.from("ratings").insert({
    booking_id: bookingId,
    seeker_id: id,
    score,
    review: text,
  });
  if (error) return { ok: false, error: "This booking already has a rating, or it is not paid yet." };
  revalidatePath("/app");
  return { ok: true };
}

export async function sendChatMessage(bookingId: string, body: string): Promise<ActionResult> {
  const text = body.trim();
  if (text.length < 1 || text.length > 2000) return { ok: false, error: "Write a message under 2000 characters." };
  const { supabase, id } = await userId();
  if (!supabase || !id) return { ok: false, error: "Log in to send a message." };
  const { data, error } = await supabase
    .from("chat_messages")
    .insert({ booking_id: bookingId, sender_id: id, body: text })
    .select("id")
    .single();
  if (error || !data) return { ok: false, error: "Chat opens after the Rs 50 payment is confirmed." };
  return { ok: true, id: data.id };
}

export async function sendChecklistMessage(bookingId: string): Promise<ActionResult> {
  const { supabase, id } = await userId();
  if (!supabase || !id) return { ok: false, error: "Log in to send a checklist." };

  const { data: booking } = await supabase
    .from("bookings")
    .select("id, visit_id, seeker_id, payment_state")
    .eq("id", bookingId)
    .maybeSingle();
  if (!booking || booking.payment_state !== "paid") {
    return { ok: false, error: "Only a paid checklist from this booking can be sent." };
  }

  const { data: visit } = await supabase
    .from("guide_visits")
    .select("id, guide_id, service_id")
    .eq("id", booking.visit_id)
    .maybeSingle();
  if (!visit || (booking.seeker_id !== id && visit.guide_id !== id)) {
    return { ok: false, error: "Only a paid checklist from this booking can be sent." };
  }

  const [{ data: items }, { data: published }] = await Promise.all([
    supabase.from("checklist_items").select("label, position").eq("visit_id", booking.visit_id).order("position", { ascending: true }),
    supabase.from("public_guide_visits").select("guide_name, office, branch, service_name").eq("id", booking.visit_id).maybeSingle(),
  ]);

  const share: ChecklistShare = {
    bookingId: booking.id,
    office: published?.office ?? "",
    branch: published?.branch ?? "",
    serviceName: published?.service_name ?? "",
    guideName: published?.guide_name ?? "",
    items: (items ?? []).map((item) => item.label),
  };
  if (share.items.length === 0) return { ok: false, error: "This booking has no checklist to send." };

  const title = checklistAdTitle(share);
  const structured = await supabase
    .from("chat_messages")
    .insert({
      booking_id: booking.id,
      sender_id: id,
      body: `Checklist · ${title}`.slice(0, 2000),
      kind: "checklist",
      checklist_payload: share,
    })
    .select("id")
    .single();
  if (!structured.error && structured.data) return { ok: true, id: structured.data.id };

  const fallbackBody = encodeChecklistBody(share);
  if (fallbackBody.length > 2000) return { ok: false, error: "This checklist is too long to send in chat." };
  const fallback = await supabase
    .from("chat_messages")
    .insert({ booking_id: booking.id, sender_id: id, body: fallbackBody })
    .select("id")
    .single();
  if (fallback.error || !fallback.data) return { ok: false, error: "The checklist could not be sent." };
  return { ok: true, id: fallback.data.id };
}

export async function enableGuideProfile(): Promise<ActionResult> {
  const { supabase, id } = await userId();
  if (!supabase || !id) return { ok: false, error: "Log in to add a guide profile." };
  const rpc = await supabase.rpc("enable_guide_profile");
  if (!rpc.error) {
    revalidatePath("/app");
    return { ok: true };
  }
  return { ok: false, error: "Guide profile setup needs the latest account update. Try again after it is applied." };
}

export async function setActiveView(view: "seeker" | "guide"): Promise<ActionResult> {
  const { supabase, id } = await userId();
  if (!supabase || !id) return { ok: false, error: "Log in to switch accounts." };
  const rpc = await supabase.rpc("set_active_view", { next_view: view });
  if (!rpc.error) {
    revalidatePath("/app");
    return { ok: true };
  }
  return { ok: false, error: "Account switching needs the latest account update. Try again after it is applied." };
}

export async function markNotificationsRead(): Promise<void> {
  const { supabase, id } = await userId();
  if (!supabase || !id) return;
  await supabase.from("notifications").update({ read_at: new Date().toISOString() }).eq("user_id", id).is("read_at", null);
  revalidatePath("/app");
}

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function saveGuideCenter(centerId: string): Promise<ActionResult> {
  const selected = centerId.trim();
  if (!uuidPattern.test(selected)) return { ok: false, error: "Choose the service center you visited." };

  const { supabase, id } = await userId();
  if (!supabase || !id) return { ok: false, error: "Log in as a guide to save your service center." };

  const extended = await supabase
    .from("profiles")
    .select("role, center_id, guide_enabled, active_view")
    .eq("id", id)
    .maybeSingle();
  const profile = extended.error
    ? (await supabase.from("profiles").select("role, center_id").eq("id", id).maybeSingle()).data
    : extended.data;
  if (!profile) return { ok: false, error: "The service center could not be saved." };
  const guideReady = profile.role === "guide" || ("guide_enabled" in profile && Boolean(profile.guide_enabled));
  if (!guideReady) return { ok: false, error: "A guide account is required." };
  if (profile.center_id) return { ok: true, id: profile.center_id };

  const { data: center, error: centerError } = await supabase
    .from("service_centers")
    .select("id")
    .eq("id", selected)
    .maybeSingle();
  if (centerError || !center) return { ok: false, error: "Choose a listed service center." };

  const { data, error } = await supabase
    .from("profiles")
    .update({ center_id: center.id })
    .eq("id", id)
    .is("center_id", null)
    .select("center_id")
    .maybeSingle();
  if (error || !data?.center_id) return { ok: false, error: "The service center could not be saved." };

  return { ok: true, id: data.center_id };
}

export async function publishVisit(input: {
  serviceId: string;
  visitedAt: string;
  tip: string;
  checklist: string[];
  evidenceNote: string;
  evidencePath: string | null;
}): Promise<ActionResult> {
  const { supabase } = await userId();
  if (!supabase) return { ok: false, error: "Log in as a guide to publish a visit." };
  const items = input.checklist.map((item) => item.trim()).filter(Boolean);
  const { data, error } = await supabase.rpc("submit_guide_visit", {
    service_uuid: input.serviceId,
    visit_time: input.visitedAt,
    visit_tip: input.tip.trim(),
    checklist: items,
  });
  if (error || !data) return { ok: false, error: friendly(error, "The visit could not be saved.") };
  if (input.evidenceNote.trim() || input.evidencePath) {
    await supabase
      .from("guide_visits")
      .update({
        evidence_note: input.evidenceNote.trim(),
        evidence_path: input.evidencePath,
      })
      .eq("id", data)
      .eq("status", "pending_review");
  }
  const published = await supabase.rpc("publish_guide_visit", { visit_uuid: data });
  if (published.error) return { ok: false, error: friendly(published.error, "The visit was saved but could not be published.") };
  revalidatePath("/app");
  return { ok: true, id: data };
}

export async function requestWithdrawal(amountPkr: number, method: string, details: string): Promise<ActionResult> {
  const { supabase } = await userId();
  if (!supabase) return { ok: false, error: "Log in as a guide to withdraw." };
  const { error } = await supabase.rpc("submit_guide_withdrawal", {
    p_amount_pkr: amountPkr,
    p_payout_method: method,
    p_payout_details: details.trim(),
  });
  if (error) return { ok: false, error: friendly(error, "The withdrawal could not be submitted.") };
  revalidatePath("/app");
  return { ok: true };
}
