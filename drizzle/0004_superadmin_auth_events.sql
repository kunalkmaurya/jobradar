CREATE TABLE "auth_events" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "user_id" uuid,
  "email" varchar(255) NOT NULL,
  "method" varchar(32) NOT NULL,
  "ip_address" varchar(64),
  "user_agent" text,
  "device" varchar(255),
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "auth_events" ADD CONSTRAINT "auth_events_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
--> statement-breakpoint
CREATE INDEX "idx_auth_events_created_at" ON "auth_events" USING btree ("created_at");
--> statement-breakpoint
CREATE INDEX "idx_auth_events_user_id" ON "auth_events" USING btree ("user_id");
--> statement-breakpoint
CREATE INDEX "idx_auth_events_method" ON "auth_events" USING btree ("method");
