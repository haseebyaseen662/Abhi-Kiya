import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { LoginForm } from "@/components/site/login-form";
import { getAccount } from "@/lib/account.server";

export const metadata: Metadata = {
  title: "Log in",
  description: "Log in to your Abhi Kiya seeker or guide account.",
};

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="mx-auto min-h-[50vh] w-full max-w-xl px-5 py-16" />}>
      <LoginScreen />
    </Suspense>
  );
}

async function LoginScreen() {
  const account = await getAccount();
  if (account) redirect("/app");
  return <LoginForm />;
}
