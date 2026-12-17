import type { Metadata } from "next";
import Link from "next/link";

import { LegalDocument, LegalSection } from "@/components/legal/legal-document";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms of service",
  description:
    "Terms for seekers, guides, digital checklist guidance, and payments on Abhi Kiya.",
};

export default function TermsPage() {
  return (
    <LegalDocument
      title="Terms of service"
      description="These terms cover seekers, guides, checklist guidance, and payments for Abhi Kiya."
    >
      <LegalSection title="Agreement">
        <p>
          These terms are between you and Abhi Kiya, {site.city}. By using the website or, when it opens, a seeker or
          guide account, you agree to these terms and to the <Link href="/privacy">privacy policy</Link> and the{" "}
          <Link href="/refund-policy">refund and cancellation policy</Link>. If you do not agree, do not use the
          service.
        </p>
      </LegalSection>
      <LegalSection title="The service">
        <p>
          Abhi Kiya helps a person who is about to visit a Pakistani service center, the seeker, learn what documents
          that exact branch asked for recently. A person who has just visited, the guide, can post a checklist for that
          branch and service and answer questions in chat. The first offices are NADRA, LESCO, SNGPL, and Passport, with
          a focus on Lahore branches.
        </p>
      </LegalSection>
      <LegalSection title="Seekers">
        <p>A seeker picks a branch and a service, chooses a recent verified guide, and pays Rs 50 to unlock that guide’s checklist and chat. You are responsible for the branch and service you select. Read the visit time before you pay. A checklist is a starting point for your own visit. The officer at the counter can still ask for something else.</p>
      </LegalSection>
      <LegalSection title="Guides">
        <p>
          A guide may post only a visit they actually made, for the branch and service they name, and only the
          documents and counter notes that were true that day. Proof of the visit may be requested. Do not post another
          person’s documents, identity numbers, or a copy of an official record that you are not allowed to share. The
          guide earns Rs 40 when a seeker unlocks the checklist. Withdrawals, when available, are to JazzCash,
          Easypaisa, or Raast.
        </p>
      </LegalSection>
      <LegalSection title="Checklists are guidance">
        <p>
          A checklist is a personal account from a recent visitor. It is not an instruction from NADRA, LESCO, SNGPL,
          the passport authority, or any other office. It is not legal advice and it is not a promise that your
          application will be accepted. Requirements change by branch and by day. Abhi Kiya does not control those
          counters.
        </p>
      </LegalSection>
      <LegalSection title="Fees and payments">
        <p>
          The seeker pays Rs 50 per booking. Rs 40 goes to the guide and Rs 10 is the platform fee. Pay securely using
          JazzCash, Easypaisa, Raast, or a debit card. Our licensed payment partner processes the charge. Abhi Kiya does
          not store wallet PINs or full card numbers. The interactive screen at <Link href="/app">/app</Link> is a
          preview and does not take payment.
        </p>
      </LegalSection>
      <LegalSection title="Refunds">
        <p>
          Refunds and cancellations are set out in the <Link href="/refund-policy">refund and cancellation policy</Link>
          . In short: cancel before unlock for a full Rs 50 refund; after unlock, a confirmed checklist issue returns
          Rs 25 automatically; a visit that was not real returns the full Rs 50.
        </p>
      </LegalSection>
      <LegalSection title="Acceptable use">
        <p>Do not:</p>
        <ul className="flex list-disc flex-col gap-2 pl-5">
          <li>Post a checklist for a visit you did not make.</li>
          <li>Use chat to harass, threaten, or ask for money outside the Rs 50 booking.</li>
          <li>Share another person’s identity document without a proper reason and their agreement.</li>
          <li>Attempt to break, scrape, or overload the service.</li>
          <li>Pretend the checklist is an official government notice.</li>
        </ul>
        <p>We may remove a checklist, end a chat, or close an account that breaks these terms.</p>
      </LegalSection>
      <LegalSection title="The public preview">
        <p>
          Until accounts and live payments open, the website is information and a preview. A message typed into the
          preview chat is not delivered to a guide. The contact form opens your email app. It does not create a support
          ticket by itself.
        </p>
      </LegalSection>
      <LegalSection title="Intellectual property">
        <p>
          The Abhi Kiya name, the speech-bubble mark, and the site design belong to {site.company}. Checklist text a
          guide writes remains the guide’s, and the guide gives Abhi Kiya permission to display it to seekers who
          unlock that booking and to keep a copy for disputes and refunds.
        </p>
      </LegalSection>
      <LegalSection title="Liability">
        <p>
          The service is provided with reasonable care. We are not liable for a refused application, a wasted trip, or
          a decision made by a government or utility office. Nothing in these terms limits liability that Pakistani law
          does not allow us to limit. Our responsibility for a booking is tied to the Rs 50 fee and the refund
          protection described in the refund policy.
        </p>
      </LegalSection>
      <LegalSection title="Governing law">
        <p>
          These terms are governed by the laws of Pakistan. The courts of Lahore have jurisdiction, without taking away
          any right a consumer has that cannot be waived.
        </p>
      </LegalSection>
      <LegalSection title="Contact">
        <p>
          Abhi Kiya, {site.city}. General questions and support:{" "}
          <a className="font-medium text-primary underline-offset-4 hover:underline" href={`mailto:${site.email}`}>
            {site.email}
          </a>
          . Disputes and refund claims:{" "}
          <a className="font-medium text-primary underline-offset-4 hover:underline" href={`mailto:${site.disputesEmail}`}>
            {site.disputesEmail}
          </a>
          .
        </p>
      </LegalSection>
    </LegalDocument>
  );
}
