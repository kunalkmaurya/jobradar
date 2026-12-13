# Email delivery

Job Radar sends four account emails: registration verification codes, password reset links, welcome messages, and optional job summaries. Their HTML and plain-text content live in `src/lib/emailTemplates/`; delivery through Resend lives in `src/lib/email.ts`.

## Required settings

- `RESEND_API_KEY`: a valid Resend API key.
- `RESEND_FROM_EMAIL`: an address on a verified sending domain.
- `NEXT_PUBLIC_APP_URL`: the public base URL used for dashboard and password reset links.
- `CRON_SECRET`: a long random secret. Set it in the Vercel production environment as well as any local environment used to test the scheduled routes. Keep it out of source control.

The sender domain can be checked in Resend. The app does not simulate successful sends when the provider is unavailable.

## Schedule and content

`vercel.json` schedules the weekly summary for Mondays at 09:00 UTC and the monthly summary for the first day of each month at 09:00 UTC. Vercel calls the protected `GET /api/jobs/digest/weekly` and `GET /api/jobs/digest/monthly` routes with `Authorization: Bearer <CRON_SECRET>`.

Weekly emails include up to eight jobs the recipient updated in the preceding Monday-to-Monday UTC window. Monthly emails cover the preceding UTC calendar month. The email includes company, role, location, status, and follow-up date when present. Users with no updated jobs in that period receive no summary. The profile setting controls whether a user receives weekly, monthly, or no summaries.

The `digest_deliveries` table prevents a user from receiving a second summary for the same frequency and period. A failed provider send releases the claim so the period can be retried. The admin-only `POST /api/jobs/digest` route accepts `{ "frequency": "weekly" }` or `{ "frequency": "monthly" }` for a manual retry of the last completed period; successful deliveries are skipped.

## Editing templates

- `account.ts`: verification, password reset, and welcome messages.
- `digest.ts`: weekly and monthly job summaries.
- `shared.ts`: common layout, button, and HTML escaping.

Each template returns a subject, HTML, and plain-text alternative. Keep user-entered fields escaped in HTML and avoid putting private job notes or referral contacts in messages.
