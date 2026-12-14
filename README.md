# SkillSwap — Peer Skill Exchange & Time-Credit Platform

**Tagline:** Teach One Hour. Learn One Hour.  
**Student Roll Number:** `2601040019`

A responsive peer-to-peer skill exchange platform where students teach skills to earn time credits and spend those credits to learn from other members—with strict booking validation, ledger-reconciled wallets, and `localStorage` persistence.

## Modules Implemented

1. **Home / Dashboard**: Live KPIs, personalized recommendations, upcoming sessions, mentor leaderboard, recently added offers, and prominent roll number badge.
2. **Skill Marketplace**: 14 skill offers across 10 categories with search (title/mentor), category & skill level filters, sorting, `"Fully Booked"` states, and self-booking protection.
3. **Credit Wallet**: 10 starting credits per member, immutable ledger (`Booking`, `Refund`, `Earning`) reconciled to balance, type filter, and CSV export.
4. **Session Booking**: 7-day slot picker with 6-point validation (credits, slot availability, past slot, max 3 active bookings, overlapping times, own offer) and unique Booking ID receipts.
5. **My Sessions**: Upcoming/Completed/Cancelled tabs, 7-day calendar view, 2-hour cancellation refund policy (`100%` ≥ 2h; `50%` rounded down < 2h) with slot release, and one-time 1–5 star ratings.
6. **Mentor Desk**: Validated skill offer creation form with future slot builder, chronological bookings queue, and post-start session completion with credit payout.

## Run Locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Build & Type-Check

```bash
npm run lint
npm run build
```

## Deploy to Vercel via GitHub

1. Create a new GitHub repository and push all files from this folder.
2. Go to [vercel.com](https://vercel.com), click **Add New Project**, and import your GitHub repository.
3. Vercel automatically uses the included `vercel.json` (`vite` framework, `npm run build`, output directory `dist`).
4. Click **Deploy** (no environment variables are required).
