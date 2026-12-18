"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { fetchCatalog } from "@/lib/catalog.server";
import { centerChoices } from "@/lib/catalog";
import type { AuthFormState } from "@/lib/auth-state";
import { validateLogin, validateRegistration } from "@/lib/registration";
import { createClient } from "@/lib/supabase/server";

async function requestOrigin() {
  const headerList = await headers();
  const host = headerList.get("x-forwarded-host") ?? headerList.get("host");
  if (!host) return process.env.NEXT_PUBLIC_APP_URL?.trim().replace(/\/$/, "") ?? "";
  const forwarded = headerList.get("x-forwarded-proto");
  const proto = forwarded ?? (host.startsWith("localhost") || host.startsWith("127.0.0.1") ? "http" : "https");
  return `${proto}://${host}`;
}

function authMessage(error: { code?: string; status?: number }, kind: "register" | "login") {
  const code = error.code ?? "";
  if (code === "user_already_exists" || code === "email_exists") {
    return "An account with this email already exists. Log in instead.";
  }
  if (code === "email_not_confirmed") return "Confirm your email first, then log in.";
  if (code === "invalid_credentials") return "That email or password does not match.";
  if (code === "weak_password") return "Use a password of at least 8 characters.";
  if (code === "over_request_rate_limit" || code === "over_email_send_rate_limit" || error.status === 429) {
    return "Too many confirmation emails were sent. Wait and try again.";
  }
  if (code === "signup_disabled") return "New accounts are not open yet. Please try again shortly.";
  if (code === "email_address_invalid" || code === "validation_failed") return "Enter a valid email address.";
  return kind === "register"
    ? "The account could not be created. Check your details and try again."
    : "Could not log in. Please try again.";
}

export async function registerAccount(_state: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const catalog = await fetchCatalog();
  const parsed = validateRegistration(
    formData,
    centerChoices(catalog.centers).map((center) => center.id),
  );
  if (!parsed.ok) return { error: parsed.error, confirmation: null };

  const supabase = await createClient();
  if (!supabase) {
    return { error: "Accounts are not available yet. Please try again shortly.", confirmation: null };
  }

  const origin = await requestOrigin();
  const { value } = parsed;
  const { data, error } = await supabase.auth.signUp({
    email: value.email,
    password: value.password,
    options: {
      emailRedirectTo: origin ? `${origin}/login` : undefined,
      data: {
        role: value.role,
        display_name: value.name,
        phone: value.phone ?? "",
        city: value.city,
        center_id: value.role === "guide" ? value.center : "",
      },
    },
  });

  if (error) return { error: authMessage(error, "register"), confirmation: null };

  const identities = data.user?.identities;
  if (data.user && Array.isArray(identities) && identities.length === 0) {
    return { error: "An account with this email already exists. Log in instead.", confirmation: null };
  }

  if (data.session) redirect("/app");

  return {
    error: null,
    confirmation: { name: value.name, email: value.email },
  };
}

export async function loginAccount(_state: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const parsed = validateLogin(formData);
  if (!parsed.ok) return { error: parsed.error, confirmation: null };

  const supabase = await createClient();
  if (!supabase) {
    return { error: "Accounts are not available yet. Please try again shortly.", confirmation: null };
  }

  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.email,
    password: parsed.password,
  });

  if (error) return { error: authMessage(error, "login"), confirmation: null };
  redirect("/app");
}

export async function signOut() {
  const supabase = await createClient();
  if (supabase) await supabase.auth.signOut();
  redirect("/");
}
