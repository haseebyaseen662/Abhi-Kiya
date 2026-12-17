# Abhi Kiya

**Walk in ready.** Get the exact document checklist for a Pakistani service-center branch from someone who was at that counter today, for **Rs 50**.

Abhi Kiya is a product of **Techsops (Pvt.) Ltd.**, Lahore, Pakistan. This repository is **Phase 1**: the public website and the approved mobile dashboard preview. It is ready to deploy on Vercel with no environment variables. Live accounts, realtime chat, and Rapid Gateway charges come in a later phase. The `/app` screen is an interactive preview and does not take payment.

## The problem

A trip to **NADRA**, **LESCO**, **SNGPL**, or a **Passport** office often costs half a day for a reason that only shows up at the window. The documents change by branch and by week. The website is old, a friend’s list is from last year, and the officer says to come back tomorrow.

## The solution

Abhi Kiya connects two people at the right moment.

- **Guide.** Someone who just finished at that exact branch posts the documents the counter actually took, with the visit time, and answers a question in chat.
- **Seeker.** Someone who is about to go picks the branch and the service, pays Rs 50, and unlocks that checklist before leaving home.

## Pricing

| What | Amount |
| --- | --- |
| Seeker pays per booking | **Rs 50** |
| Guide earns | **Rs 40** |
| Platform fee | **Rs 10** |
| Refund protection if a checklist issue is reported | **Rs 25 back** |

The Rs 25 is part of the Rs 50. It is not an extra charge. Payments, when bookings are live, are collected by **Rapid Gateway** (`rapidgateway.pk`) with JazzCash, Easypaisa, Raast, or a debit card.

## What you can open

- `/` — public showcase. Scroll-driven story of the problem, the three-step solution, pricing, Lahore testimonials, and contact.
- `/app` — the approved mobile dashboard. Search filters service centers and guides. A guide card opens a slide-up sheet with the branch, visit time, rating, locked checklist, and Rs 50 unlock preview.
- `/privacy`, `/refund-policy`, `/terms` — merchant pages for Rapid Gateway review.
- Contact: **support@abhikiya.pk**, Abhi Kiya by Techsops (Pvt.) Ltd., Lahore, Pakistan. The form opens your email app. It does not store a submission.

## Tech stack

- Next.js (App Router) and TypeScript
- Tailwind CSS
- shadcn/ui
- lucide-react
- GSAP and ScrollTrigger, with `@gsap/react`
- Framer Motion

Phase 1 does not need a database, an API key, or any environment variable to build or render.

## Run it

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
npm run build
```

## Deploy on Vercel

Import this repository. Framework preset: Next.js. Do not add environment variables for Phase 1. Deploy, then submit the live URL, plus `/privacy`, `/refund-policy`, and `/terms`, for Rapid Gateway merchant approval.
