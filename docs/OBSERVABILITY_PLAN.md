# Job Radar observability plan

This is the implementation checklist for the protected Super Admin dashboard. It covers product usage, security activity, application reliability, and infrastructure. A displayed number must name its source, time window, and last successful update. Never present a database count as live server health.

## Current baseline

- `/superadmin` shows account, job, workspace, membership, and role counts from PostgreSQL. Its `queryDurationMs` measures only the observability API request.
- `/superadmin/access` reads the latest 50 successful sign-ins from `auth_events`, with method, email, inferred device, IP, and time. This requires `drizzle/0004_superadmin_auth_events.sql` to be applied; historical sign-ins cannot be reconstructed.
- `recordSignIn` runs after verified registration, password login, and Google callback. The code trusts the first `x-forwarded-for` value and stores full user agent; validate the trusted proxy chain before treating that IP as authoritative.
- Route visits and selected job, ingestion, and digest actions write to `telemetry_events`. General HTTP latency and error metrics, failed-login audit, database health series, and CPU/memory metrics are still missing.

## Coverage targets

| Page            | Questions to answer                            | Minimum measures                                                                                                                                                                       |
| --------------- | ---------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Overview        | Is the app available and being used?           | Request rate, 5xx rate, p50/p95 latency, active users (daily/weekly), sign-ins, new accounts, jobs saved, last data update, dependency status.                                         |
| Accounts        | Who joined and who is active?                  | New users by day and auth method; active users by day/week; last activity and role; account creation and activation funnel.                                                            |
| Access activity | Who accessed the app, how, and was it unusual? | Successful and failed logins by method and reason; timestamp, coarse device/browser, IP (restricted detail), coarse region when supported; session revocations and privileged actions. |
| Usage           | Which journeys work?                           | Visits to dashboard/feed/analytics; job save source (manual, bookmarklet, feed, Telegram); status changes; follow-up usage; workspace invites and joins; funnel completion.            |
| Operations      | What is failing or slowing down?               | API endpoint latency/error rate, database query latency/errors, scraper success and duration, AI parse failure/cost, Telegram webhook/poller lag, email delivery failures.             |

Start with Overview, Access activity, and Operations. Use separate pages or drill-downs for Usage and account cohorts when data exists. Show empty or unavailable states instead of zero for missing instrumentation.

## Event contract

Use one server-side event envelope for security and business actions: `event_id`, `event_name`, `occurred_at` (UTC), `request_id` or `trace_id`, `actor_user_id` (nullable), `workspace_id` (nullable), `outcome`, `source`, and a small allowlisted `properties` object. Add `schema_version`. Generate one request ID at the edge and propagate it through API, ingestion, AI, and email calls. Avoid putting raw URLs, notes, prompt text, tokens, credentials, or email bodies in properties.

| Event group   | Record these events                                                                                                                                        | Dimensions and outcomes                                                                                         |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| Identity      | `signup_started`, `signup_succeeded`, `signup_failed`, `login_succeeded`, `login_failed`, `logout`, `password_reset_requested`, `password_reset_completed` | Method `password`/`google`, safe failure category, coarse device, timestamp. Never log password or reset token. |
| Authorization | `access_denied`, `role_changed`, `superadmin_viewed`, `session_revoked`                                                                                    | Route group, role before/after, actor, target user, reason. Privileged actions need an immutable audit trail.   |
| Job journey   | `job_save_attempted`, `job_saved`, `job_save_failed`, `job_status_changed`, `followup_set`, `feed_job_tracked`                                             | Source, old/new status, failure category, duration. Store IDs rather than job text or full external URLs.       |
| Collaboration | `workspace_created`, `invite_created`, `invite_join_succeeded`, `invite_join_failed`, `member_removed`                                                     | Workspace ID, actor, outcome, safe reason; never log invite codes.                                              |
| Pipeline      | `ingestion_started`, `scrape_completed`, `parse_completed`, `ingestion_completed`, `ingestion_failed`, `digest_sent`, `digest_failed`                      | Source, target, stage, duration, fallback used, provider, normalized error code, retry count.                   |

Count active users from distinct authenticated `actor_user_id` with a meaningful event, not merely page loads. Define activation as a new account saving its first job within seven days. Track the signup-to-first-save conversion by signup cohort. Define sign-in count as events, not distinct people. Define response rate explicitly from job status transitions; the current dashboard label should not be treated as a platform availability metric.

## HTTP and dependency telemetry

Instrument route handlers and server operations with a standard OpenTelemetry-compatible collector or hosting provider telemetry. Record `route_template` (for example `/api/jobs/[id]`), method, status class, duration, request ID, and deployment version. Never use raw path/query as a metric label: job IDs and query strings create high-cardinality data and can contain private content. Build request volume and top endpoints from aggregated templates, with p50/p95 latency and 4xx/5xx rates. Treat expected validation 4xx separately from server faults. Sample successful traces; retain all error traces with sensitive attributes removed.

Measure PostgreSQL connection failures, query duration by operation, slow queries, pool/connection pressure (if exposed), and migration status. For scraping, measure each source domain's success rate, timeout, fallback rate, and duration without storing fetched page content. For AI parsing, measure provider, model, latency, error class, token usage and estimated cost; avoid logging prompts/responses containing job or user data. For Telegram and digest email, measure deliveries, retries, failures, and time from receipt to saved job. Alert on repeated failures or a stopped poller/webhook.

CPU, memory, instance count, restarts, cold starts, and network use must come from the hosting/runtime provider or metrics agent. Database CPU/storage/connection charts must come from Neon or equivalent provider metrics. If the provider does not expose a measure, label it unavailable; do not infer it from a request timer. Pair every dependency chart with its source and sampling interval.

## Location, IP, and privacy

IP address is useful for account security investigations, not a precise location. Derive country/region only from a trusted edge IP and a documented GeoIP source; show `Unknown` when unavailable. Do not claim GPS or city accuracy. Validate forwarded headers against a known proxy, normalize IPv4/IPv6, and document when multiple proxies are involved. Keep raw IP and full user agent in a restricted security view with access logs, short retention, and an incident purpose. Prefer coarse country, device family, and browser family for aggregate charts. Do not expose raw IP in exports by default.

Suggested starting retention, subject to the applicable legal/privacy review: raw security events 30–90 days; aggregated usage/operations 12–13 months; traces/logs 7–30 days. Support deletion/anonymization requests, avoid analytics cookies until consent and policy are decided, and disclose security logging in the privacy notice. Apply least-privilege permissions to the telemetry store and audit who views or exports security details.

## Alerts and operating targets

Define a small set of service level indicators before paging anyone: successful authenticated API requests, p95 latency of core reads/writes, and successful ingestion completion. Proposed initial targets for review: 99.9% monthly availability for core authenticated requests and p95 under 1 second for ordinary database-backed API calls, excluding external scraping/AI. Measure a baseline before committing to these targets. Alert on sustained 5xx or latency increases, failed sign-in spikes per account/IP, audit-writing failures, database unavailability, ingestion backlog, and email/webhook failure. Group and deduplicate alerts; include a link to a runbook, affected route/dependency, start time, and request IDs.

## Rollout order and acceptance checks

1. Apply the auth-event migration, verify one password and one Google sign-in, and confirm only superadmins can query access logs. Make failed audit writes visible to operators.
2. Add request IDs, structured logs, HTTP latency/error metrics, and database dependency checks. Verify a forced server error appears in the Operations view with a matching request ID.
3. Add allowlisted product events at server-side mutation points in jobs, feed tracking, workspaces, Telegram ingestion, AI parsing, and digests. Check counts against database records and verify duplicate/retry behavior.
4. Connect runtime and Neon provider metrics. Label each chart with its actual source and timestamp; distinguish unavailable data from healthy zero.
5. Add coarse geography and security anomaly views after trusted IP extraction, retention, access controls, and privacy notice are implemented.

For every chart, test the empty state, missing provider, timezone boundary, role protection, and stale data state. Keep product analytics and operational telemetry separate from the user's private job notes and referral contacts.
