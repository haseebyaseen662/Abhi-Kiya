import "server-only";

import type { AccountProfile, AccountRole } from "@/lib/account";
import { createClient } from "@/lib/supabase/server";

function asRole(value: string): AccountRole | null {
  if (value === "seeker" || value === "guide") return value;
  return null;
}

export async function getAccount(): Promise<AccountProfile | null> {
  const supabase = await createClient();
  if (!supabase) return null;

  const { data, error } = await supabase.auth.getClaims();
  const userId = error ? null : data?.claims.sub;
  if (!userId) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name, role, city, phone, center_id")
    .eq("id", userId)
    .maybeSingle();

  if (!profile) {
    return {
      id: userId,
      displayName: "Abhi Kiya member",
      role: null,
      city: "Lahore",
      phone: null,
      centerId: null,
      centerLabel: null,
    };
  }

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
    role: asRole(profile.role),
    city: profile.city,
    phone: profile.phone,
    centerId: profile.center_id,
    centerLabel,
  };
}
