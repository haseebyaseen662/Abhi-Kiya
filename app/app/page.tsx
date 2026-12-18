import type { Metadata } from "next";
import { Suspense } from "react";

import { AppFrame } from "@/components/app/app-frame";
import { loadAppSnapshot } from "@/lib/app-data.server";

export const metadata: Metadata = {
  title: "App",
  description: "Find a Lahore branch checklist, pay Rs 50, and chat with the guide who visited today.",
};

export default function AppPage() {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-background" />}>
      <ConnectedApp />
    </Suspense>
  );
}

async function ConnectedApp() {
  const snapshot = await loadAppSnapshot();
  return <AppFrame snapshot={snapshot} />;
}
