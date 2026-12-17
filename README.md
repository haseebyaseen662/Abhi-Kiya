# Abhi Kiya

**Walk in ready.** Get the exact document checklist for a Pakistani service-center branch from someone who was at that counter today, for **Rs 50**.

Abhi Kiya is based in **Lahore, Pakistan**. This repository is **Phase 1**: the public website, registration preview, and the approved mobile dashboard. It builds and renders with no environment variables. Live accounts and payments come later. The `/app` screen is an interactive preview and does not take payment.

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

The Rs 25 is part of the Rs 50. It is not an extra charge. Seekers pay with JazzCash, Easypaisa, Raast, or a debit card.

## What you can open

- `/` — public showcase: the problem, the three-step solution, pricing, Lahore testimonials, and contact.
- `/register?role=seeker` and `/register?role=guide` — registration preview. Nothing is stored.
- `/app` — interactive mobile preview. Search filters service centers and guides. A guide card opens the branch, visit time, rating, locked checklist, and Rs 50 unlock preview.
- `/privacy`, `/refund-policy`, `/terms` — policies for Abhi Kiya, Lahore.
- Contact: **abhikiyasupport@gmail.com** for general questions and support. **abhikiyadispute@gmail.com** for disputes and refund claims. Abhi Kiya, Lahore, Pakistan. The form opens your email app. It does not store a submission.

## For developers

The app is a TypeScript web project with no required environment variables. Install dependencies, then run the dev server or a production build:

```bash
npm install
npm run dev
npm run build
```

Open [http://localhost:3000](http://localhost:3000).
