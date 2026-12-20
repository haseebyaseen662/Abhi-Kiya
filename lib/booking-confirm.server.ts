import "server-only";

import { revalidatePath } from "next/cache";

import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export type ConfirmedBooking = {
  id: string;
  summary: string;
  checklist: string[];
  branch: string;
  serviceName: string;
  guideName: string;
};

export async function readConfirmedBooking(tracker: string): Promise<ConfirmedBooking | null> {
  const token = tracker.trim();
  if (token.length < 4) return null;
  const admin = createAdminClient();
  const session = admin ? null : await createClient();
  const client = admin ?? session;
  if (!client) return null;

  const { data: booking } = await client
    .from("bookings")
    .select("id, visit_id, payment_state")
    .eq("payment_tracker", token)
    .maybeSingle();
  if (!booking || booking.payment_state !== "paid") return null;

  const [{ data: visit }, { data: items }] = await Promise.all([
    client
      .from("public_guide_visits")
      .select("guide_name, branch, service_name")
      .eq("id", booking.visit_id)
      .maybeSingle(),
    client.from("checklist_items").select("label, position").eq("visit_id", booking.visit_id).order("position", { ascending: true }),
  ]);

  const branch = visit?.branch?.trim() || "Branch";
  const serviceName = visit?.service_name?.trim() || "checklist";
  const guideName = visit?.guide_name?.trim() || "the guide";
  return {
    id: booking.id,
    summary: `${branch} · ${serviceName}. The checklist from ${guideName} is unlocked.`,
    checklist: (items ?? []).map((item) => item.label),
    branch,
    serviceName,
    guideName,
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
