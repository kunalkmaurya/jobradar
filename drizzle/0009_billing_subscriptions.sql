CREATE TABLE IF NOT EXISTS "billing_subscriptions" (
  "user_id" uuid PRIMARY KEY REFERENCES "users"("id") ON DELETE CASCADE,
  "provider_subscription_id" varchar(100) UNIQUE,
  "provider_customer_id" varchar(100),
  "status" varchar(30) NOT NULL DEFAULT 'pending',
  "period_start" timestamptz,
  "period_end" timestamptz,
  "credits_used" integer NOT NULL DEFAULT 0,
  "daily_credits_used" integer NOT NULL DEFAULT 0,
  "daily_credits_date" varchar(10),
  "last_event_at" timestamptz,
  "updated_at" timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS "idx_billing_subscription_provider" ON "billing_subscriptions"("provider_subscription_id");
CREATE TABLE IF NOT EXISTS "billing_events" (
  "id" varchar(120) PRIMARY KEY,
  "type" varchar(80) NOT NULL,
  "created_at" timestamptz NOT NULL DEFAULT now()
);
