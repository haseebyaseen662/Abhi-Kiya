import type { AccountRole } from "@/lib/account";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type RegistrationInput = {
  role: AccountRole;
  name: string;
  email: string;
  phone: string | null;
  password: string;
  city: string;
  center: string;
};

export function validateRegistration(
  formData: FormData,
  centers: string[],
): { ok: true; value: RegistrationInput } | { ok: false; error: string } {
  const roleValue = String(formData.get("role") ?? "");
  const role: AccountRole | null = roleValue === "guide" || roleValue === "seeker" ? roleValue : null;
  const name = String(formData.get("name") ?? "")
    .trim()
    .replace(/\s+/g, " ");
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const phoneRaw = String(formData.get("phone") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const city = String(formData.get("city") ?? "")
    .trim()
    .replace(/\s+/g, " ");
  const center = String(formData.get("center") ?? "").trim();

  if (!role || name.length < 2 || name.length > 80 || !emailPattern.test(email) || password.length < 8 || password.length > 72) {
    return { ok: false, error: "Check your name, email, and a password of at least 8 characters." };
  }

  const phoneDigits = phoneRaw.replace(/\D/g, "");
  if (phoneRaw && (phoneDigits.length < 10 || phoneRaw.length > 30)) {
    return { ok: false, error: "Enter a phone number with at least 10 digits, or leave it blank." };
  }

  if (role === "guide" && (city.length < 2 || city.length > 80 || !centers.includes(center))) {
    return { ok: false, error: "Choose the service center you visited and enter your city." };
  }

  return {
    ok: true,
    value: {
      role,
      name,
      email,
      phone: phoneRaw || null,
      password,
      city: role === "guide" ? city : "Lahore",
      center,
    },
  };
}

export function validateLogin(formData: FormData): { ok: true; email: string; password: string } | { ok: false; error: string } {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") ?? "");
  if (!emailPattern.test(email) || password.length < 8) {
    return { ok: false, error: "Enter the email and password for your account." };
  }
  return { ok: true, email, password };
}
