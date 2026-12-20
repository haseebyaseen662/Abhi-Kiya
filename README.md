# Abhi Kiya

**Walk in ready.** Get the exact document checklist for a Pakistani service-center branch from someone who was at that counter today, for **Rs 50**.

Abhi Kiya is based in **Lahore, Pakistan**. This repository is the public website, registration, login, and the approved mobile dashboard. It builds with no environment variables. When the account variables in `.env.example` are set, registration stores a seeker or guide profile, login opens the app, and the app reads service centers and services from the database. The Rs 50 checkout is unchanged.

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
- `/register?role=seeker` and `/register?role=guide` — create a seeker or guide account. Email is the login. Phone and a guide's city are saved on the profile. A new account confirms that email before logging in. A guide who has no saved service center is asked for the center they visited the first time they sign in.
- `/login` — sign in and open the app. Two judge demo buttons sign in as a fictional seeker or guide without a confirmation email. One login can add a guide profile and switch between seeker and guide without a second email.
- `/app` — the logged-in app. On phones it uses a full-screen layout with bottom navigation. On laptops and desktops it uses the full window with a left sidebar. Seekers pick a center, branch, and service, book for Rs 50, unlock the checklist, report an issue, rate the guide, and chat. Guides who still need a service center complete a short setup first, then log a visit, publish it, see earnings, withdraw, and reply in chat.
- `/privacy`, `/refund-policy`, `/terms` — policies for Abhi Kiya, Lahore.
- Contact: **abhikiyasupport@gmail.com** for general questions and support. **abhikiyadispute@gmail.com** for disputes and refund claims. Abhi Kiya, Lahore, Pakistan. The form opens your email app. It does not store a submission.

## For developers

The app is a TypeScript web project. It builds without environment variables. Copy `.env.example` and set the account variables in your host or local environment before registration, login, and live service-center data will work. Install dependencies, then run the dev server or a production build:

```bash
npm install
npm run dev
npm run build
```

Open [http://localhost:3000](http://localhost:3000).
