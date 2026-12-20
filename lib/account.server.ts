import "server-only";

import type { AccountProfile, AccountRole } from "@/lib/account";
import { createClient } from "@/lib/supabase/server";

function asRole(value: string | null | undefined): AccountRole | null {
  if (value === "seeker" || value === "guide") return value;
  return null;
}

function missingColumn(message: string | undefined) {
  const text = message?.toLowerCase() ?? "";
  return text.includes("guide_enabled") || text.includes("active_view") || text.includes("seeker_enabled") || text.includes("column");
}

export async function getAccount(): Promise<AccountProfile | null> {
  const supabase = await createClient();
  if (!supabase) return null;

  const { data, error } = await supabase.auth.getClaims();
  const userId = error ? null : data?.claims.sub;
  if (!userId) return null;

  const extended = await supabase
    .from("profiles")
    .select("display_name, role, city, phone, center_id, guide_enabled, seeker_enabled, active_view")
    .eq("id", userId)
    .maybeSingle();

  const profile = extended.error && missingColumn(extended.error.message)
    ? (
        await supabase
          .from("profiles")
          .select("display_name, role, city, phone, center_id")
          .eq("id", userId)
          .maybeSingle()
      ).data
    : extended.data;

  if (!profile) {
    return {
      id: userId,
      displayName: "Abhi Kiya member",
      role: null,
      signupRole: null,
      guideEnabled: false,
      seekerEnabled: true,
      city: "Lahore",
      phone: null,
      centerId: null,
      centerLabel: null,
    };
  }

  const signupRole = asRole(profile.role);
  const guideEnabled = "guide_enabled" in profile ? Boolean(profile.guide_enabled) || signupRole === "guide" : signupRole === "guide";
  const seekerEnabled = "seeker_enabled" in profile ? Boolean(profile.seeker_enabled) : true;
  const activeView = asRole("active_view" in profile ? String(profile.active_view ?? "") : null) ?? signupRole;

  let centerLabel: string | null = null;
  if (profile.center_id) {
    const { data: center } = await supabase
      .from("service_centers")
      .select("office, branch")
      .eq("id", profile.center_id)
      .maybeSingle();
    if (center) centerLabel = `${center.office} · ${center.branch}`;
  }

  return {
    id: userId,
    displayName: profile.display_name,
    role: activeView,
    signupRole,
    guideEnabled,
    seekerEnabled,
    city: profile.city,
    phone: profile.phone,
    centerId: profile.center_id,
    centerLabel,
  };
}
