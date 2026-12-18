import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { RegisterForm } from "@/components/site/register-form";
import { getAccount } from "@/lib/account.server";
import { centerChoices } from "@/lib/catalog";
import { fetchCatalog } from "@/lib/catalog.server";

export const metadata: Metadata = {
  title: "Register",
  description: "Register as a seeker or a guide with Abhi Kiya in Lahore.",
};

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="mx-auto min-h-[50vh] w-full max-w-xl px-5 py-16" />}>
      <RegisterScreen />
    </Suspense>
  );
}

async function RegisterScreen() {
  const [account, catalog] = await Promise.all([getAccount(), fetchCatalog()]);
  if (account) redirect("/app");

  return <RegisterForm centers={centerChoices(catalog.centers)} />;
}
