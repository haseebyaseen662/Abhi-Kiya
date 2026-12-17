import type { Metadata } from "next";
import { Suspense } from "react";

import { RegisterForm } from "@/components/site/register-form";

export const metadata: Metadata = {
  title: "Register",
  description: "Register as a seeker or a guide with Abhi Kiya in Lahore.",
};

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="mx-auto min-h-[50vh] w-full max-w-xl px-5 py-16" />}>
      <RegisterForm />
    </Suspense>
  );
}
