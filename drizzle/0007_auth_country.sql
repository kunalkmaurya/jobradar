ALTER TABLE "auth_events" ADD COLUMN "country_code" varchar(2);
--> statement-breakpoint
CREATE INDEX "idx_auth_events_country_code" ON "auth_events" USING btree ("country_code");
