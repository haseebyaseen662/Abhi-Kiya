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
    .select("display_name, role, city, phone")
    .eq("id", userId)
    .maybeSingle();

  if (!profile) {
    return {
      id: userId,
      displayName: "Abhi Kiya member",
      role: null,
      city: "Lahore",
      phone: null,
    };
  }

  return {
    id: userId,
    displayName: profile.display_name,
    role: asRole(profile.role),
    city: profile.city,
    phone: profile.phone,
  };
}
