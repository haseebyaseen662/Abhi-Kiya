import type { Metadata } from "next";
import Link from "next/link";

import { LegalDocument, LegalSection } from "@/components/legal/legal-document";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: `How ${site.company} handles information for seekers, guides, and the public website.`,
};

export default function PrivacyPage() {
  return (
    <LegalDocument
      title="Privacy policy"
      description="This policy explains what Abhi Kiya handles today on the public website, and what the booking service handles when seekers and guides use it."
    >
      <LegalSection title="Who we are">
        <p>
          Abhi Kiya, {site.city}, operates this service. For privacy questions, email{" "}
          <a className="font-medium text-primary underline-offset-4 hover:underline" href={`mailto:${site.email}`}>
            {site.email}
          </a>
          .
        </p>
      </LegalSection>
      <LegalSection title="The public website today">
        <p>
          The pages at this website explain the service and show an interactive preview of the mobile app. You do not
          need an account to read them. The contact form opens your own email app and addresses a message to{" "}
          {site.email}. It does not send the message to a server we operate, and we do not store that draft. The
          preview at <Link href="/app">/app</Link> keeps what you type, such as a search or a chat line, in your browser
          only. It does not create an account and it does not take a payment.
        </p>
      </LegalSection>
      <LegalSection title="Information the service uses">
        <p>When bookings are open, the service uses the information needed to run a visit checklist and a chat:</p>
        <ul className="flex list-disc flex-col gap-2 pl-5">
          <li>Name, phone number, and email address for a seeker or guide account.</li>
          <li>The city, branch, and service you pick, such as NADRA Shimla Pahari or LESCO Gulberg.</li>
          <li>Checklist text, visit time, and proof of a visit that a guide chooses to share.</li>
          <li>Chat messages between a seeker and a guide about that booking.</li>
          <li>Booking status, the Rs 50 charge, and any Rs 25 refund protection report.</li>
          <li>Basic device and log data used to keep the service reliable and to investigate abuse.</li>
        </ul>
      </LegalSection>
      <LegalSection title="Payments">
        <p>
          Payments are processed by our licensed payment partner, which supports JazzCash, Easypaisa, Raast, and debit
          cards. Abhi Kiya does not store wallet PINs, full card numbers, or card security codes. Our payment processor
          receives the details required to take the Rs 50 and to send a refund. We keep a booking reference, the amount,
          the method type, and the payment status so we can show the booking and handle the Rs 25 protection. Account
          data is held on secure cloud infrastructure.
        </p>
      </LegalSection>
      <LegalSection title="How we use information">
        <p>We use this information to:</p>
        <ul className="flex list-disc flex-col gap-2 pl-5">
          <li>Show branch-specific checklists and connect a seeker with the guide who wrote one.</li>
          <li>Take the Rs 50 booking fee and pay the guide’s Rs 40 share.</li>
          <li>Review a reported checklist issue and return Rs 25 when the protection applies.</li>
          <li>Prevent fake visits, spam, and misuse of chat.</li>
          <li>Reply to you and keep records we are required to keep.</li>
        </ul>
        <p>We do not sell personal information.</p>
      </LegalSection>
      <LegalSection title="Who can see it">
        <p>
          A guide sees the seeker’s messages for that booking. A seeker sees the guide’s name, the visit details the
          guide published, and the checklist after unlock. Our team can review a booking, a checklist, and a chat when
          we are handling support, a refund report, or abuse. Our payment processor sees what it needs to take or return
          a payment.
          We may also share information if Pakistani law requires it.
        </p>
      </LegalSection>
      <LegalSection title="How long we keep it">
        <p>
          Account and booking records stay while the account is open and for a limited period after that, so disputes,
          refunds, and legal duties can be finished. You can ask us to delete an account by emailing {site.email}. We
          may keep a booking record where a payment, a refund, or a legal claim still needs it.
        </p>
      </LegalSection>
      <LegalSection title="Your choices">
        <p>
          You can ask for a copy of your information, a correction, or deletion, at {site.email}. You can stop using
          the service at any time. The public website uses no advertising tracker. If we add a cookie that is not
          required for the site to work, we will say so on this page before it is set.
        </p>
      </LegalSection>
      <LegalSection title="Children">
        <p>Abhi Kiya is not for children. Do not create an account if you are under 18.</p>
      </LegalSection>
      <LegalSection title="Changes">
        <p>
          If this policy changes, the date at the top of the page will change. For a material change to how bookings
          use information, we will also post a notice on the site.
        </p>
      </LegalSection>
    </LegalDocument>
  );
}
