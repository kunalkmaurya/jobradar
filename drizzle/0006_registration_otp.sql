CREATE TABLE "pending_registrations" (
  "email" varchar(255) PRIMARY KEY NOT NULL,
  "name" varchar(255) NOT NULL,
  "password_hash" text NOT NULL,
  "code_hash" varchar(64) NOT NULL,
  "attempts" integer DEFAULT 0 NOT NULL,
  "expires_at" timestamp with time zone NOT NULL,
  "sent_at" timestamp with time zone DEFAULT now() NOT NULL
);
