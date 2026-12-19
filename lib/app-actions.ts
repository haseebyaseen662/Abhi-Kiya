"use server";

import { revalidatePath } from "next/cache";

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
  const row = rows.find((item) => item.payment_state.toLowerCase() === "paid") ?? rows[0];
  if (!row) return { ok: true, booking: null };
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

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role, center_id")
    .eq("id", id)
    .maybeSingle();
  if (profileError || !profile) return { ok: false, error: "The service center could not be saved." };
  if (profile.role !== "guide") return { ok: false, error: "A guide account is required." };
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
    .eq("role", "guide")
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
