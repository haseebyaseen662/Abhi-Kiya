import "server-only";

import { revalidatePath } from "next/cache";

import { createAdminClient } from "@/lib/supabase/admin";

export type ConfirmedBooking = {
  summary: string;
  checklist: string[];
};

export async function readConfirmedBooking(tracker: string): Promise<ConfirmedBooking | null> {
  const admin = createAdminClient();
  const token = tracker.trim();
  if (!admin || token.length < 4) return null;

  const { data: booking } = await admin
    .from("bookings")
    .select("visit_id, payment_state")
    .eq("payment_tracker", token)
    .maybeSingle();
  if (!booking || booking.payment_state !== "paid") return null;

  const [{ data: visit }, { data: items }] = await Promise.all([
    admin
      .from("public_guide_visits")
      .select("guide_name, branch, service_name")
      .eq("id", booking.visit_id)
      .maybeSingle(),
    admin.from("checklist_items").select("label, position").eq("visit_id", booking.visit_id).order("position", { ascending: true }),
  ]);

  const branch = visit?.branch?.trim() || "Branch";
  const serviceName = visit?.service_name?.trim() || "checklist";
  const guideName = visit?.guide_name?.trim() || "the guide";
  return {
    summary: `${branch} · ${serviceName}. The checklist from ${guideName} is unlocked.`,
    checklist: (items ?? []).map((item) => item.label),
  };
}

export async function confirmPaidTracker(tracker: string) {
  const admin = createAdminClient();
  const token = tracker.trim();
  if (!admin || token.length < 4) return false;
  const { error } = await admin.rpc("confirm_booking_payment", { tracker: token });
  if (error) return false;
  revalidatePath("/app");
  const { data } = await admin.from("bookings").select("payment_state").eq("payment_tracker", token).maybeSingle();
  return data?.payment_state === "paid";
}
