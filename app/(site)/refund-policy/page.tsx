import type { Metadata } from "next";
import Link from "next/link";

import { LegalDocument, LegalSection } from "@/components/legal/legal-document";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Refund policy",
  description:
    "Rs 50 booking fee, instant digital checklist access, and Rs 25 refund protection when a checklist issue is reported.",
};

export default function RefundPolicyPage() {
  return (
    <LegalDocument
      title="Refund and cancellation policy"
      description="A seeker pays Rs 50 to unlock one verified checklist and chat with that guide. Rs 25 comes back when a checklist issue is reported."
    >
      <LegalSection title="The booking fee">
        <ul className="flex list-disc flex-col gap-2 pl-5">
          <li>The seeker pays Rs 50 for one booking.</li>
          <li>Rs 40 is the verified guide’s earning.</li>
          <li>Rs 10 is the platform fee.</li>
          <li>Rs 25 refund protection is part of the Rs 50. It is not an extra fee.</li>
        </ul>
        <p>
          Pay securely using JazzCash, Easypaisa, Raast, or a debit card. Our payment processor handles the charge. The
          public preview at <Link href="/app">/app</Link> does not charge a payment.
        </p>
      </LegalSection>
      <LegalSection title="What is delivered">
        <p>
          Unlock is instant. The seeker receives a digital checklist for one branch and one service, plus live in-app
          chat with the guide who posted it. Because the checklist is digital and is shown immediately, a change of
          mind after unlock is not a full cancellation.
        </p>
      </LegalSection>
      <LegalSection title="Cancellation before unlock">
        <p>
          If the seeker cancels before the checklist is unlocked, nothing has been delivered. The full Rs 50 is
          refunded through the original payment method.
        </p>
      </LegalSection>
      <LegalSection title="Rs 25 refund protection">
        <p>After unlock, report a checklist issue if the list is:</p>
        <ul className="flex list-disc flex-col gap-2 pl-5">
          <li>wrong for that branch and service,</li>
          <li>missing a document the counter required that day, or</li>
          <li>for a different branch, service, or day than the one booked.</li>
        </ul>
        <p>
          When the report is confirmed, Rs 25 is refunded automatically to the seeker. The refund goes back through our
          payment processor to the same JazzCash wallet, Easypaisa wallet, Raast account, or debit card. How long it
          takes to appear depends on that method.
        </p>
        <p>
          The other Rs 25 is not refunded for a routine checklist issue, because the digital note and the chat were
          delivered. Abhi Kiya applies the adjustment. You do not need to start a chargeback to use the protection.
        </p>
      </LegalSection>
      <LegalSection title="When the full Rs 50 comes back">
        <p>
          The full Rs 50 is refunded if the guide’s visit was not real, or if the checklist was never unlocked after a
          successful charge. Guide earnings for that booking are reversed in those cases.
        </p>
      </LegalSection>
      <LegalSection title="How to report">
        <p>
          When bookings are live, report the issue from the booking and include the branch, the service, and what the
          counter actually asked for. Send disputes and refund claims to{" "}
          <a className="font-medium text-primary underline-offset-4 hover:underline" href={`mailto:${site.disputesEmail}`}>
            {site.disputesEmail}
          </a>
          . For anything else, write to{" "}
          <a className="font-medium text-primary underline-offset-4 hover:underline" href={`mailto:${site.email}`}>
            {site.email}
          </a>
          . A report that repeats without a new counter visit, or that misstates what the office asked for, can be
          declined.
        </p>
      </LegalSection>
      <LegalSection title="Guides">
        <p>
          A guide is paid Rs 40 when a seeker unlocks their checklist. If Rs 25 protection is confirmed, or the full
          fee is returned because the visit was not real, the guide’s earning for that booking is adjusted before
          withdrawal to JazzCash, Easypaisa, or Raast.
        </p>
      </LegalSection>
      <LegalSection title="This policy and the terms">
        <p>
          This page is the refund and cancellation policy for Abhi Kiya. The <Link href="/terms">terms of service</Link>{" "}
          explain what a checklist is, and what it is not.
        </p>
      </LegalSection>
    </LegalDocument>
  );
}
