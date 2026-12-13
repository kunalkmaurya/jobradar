# Billing pilot

The app has a test mode Dodo checkout. A three-day trial grants 20 AI extractions total. After the first successful paid renewal, the allowance becomes 20 AI extractions per UTC day and 60 per subscription month. Manual job entry and tracking an existing public job do not spend credits. AI extraction is charged before the model call; a failed extraction is refunded.

## Set up

1. Apply `drizzle/0009_billing_subscriptions.sql` to the same database used by the app.
2. Create a recurring monthly product with a three-day free trial in a Dodo test account. Put its product ID in `DODO_PRO_PRODUCT_ID`. Keep the trial card-required for the first test so Dodo can charge at trial end.
3. Set `DODO_PAYMENTS_MODE=test_mode`, the test API key, the test webhook secret, and `NEXT_PUBLIC_APP_URL`.
4. Register `https://your-app.example/api/billing/webhook` in Dodo test mode. Subscribe to subscription lifecycle events and `payment.succeeded`.
5. Run a test checkout from `/billing`. Confirm the `subscription.active` webhook creates a trial with 20 credits. At trial end, confirm the first successful `payment.succeeded` or `subscription.renewed` event changes the plan to Pro and resets the monthly balance to 60.
6. Set `BILLING_ENABLED=true` only after the test flow and all account access paths have been verified. This flag enables entitlement enforcement; checkout remains test mode only.

The app never grants access from a checkout return URL. Only a verified webhook can activate a subscription. The webhook requires `job_radar_user_id` in subscription metadata on the first event; verify that Dodo forwards checkout metadata to subscription events in your test account. If the provider sends a different payload, adapt the event mapper before enabling billing.

The pilot allows one test subscription per Job Radar account. Use a fresh test account for another trial. Trial access ends at Dodo's next billing date if no successful paid renewal arrives.

Telegram pod posts require the sender's Telegram ID to be linked to a Job Radar account when billing is enabled. Unlinked posts are skipped. Admin bot posts remain available to linked admins. Public feed browsing and tracking stay available without an AI credit.

This is a test integration, not a production payment launch. Obtain written confirmation from Dodo and professional payments advice on merchant eligibility and settlement before making checkout live. Review Dodo's current subscription, checkout, and webhook documentation before production rollout.
