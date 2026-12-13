CREATE TABLE "telemetry_events" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "schema_version" integer DEFAULT 1 NOT NULL,
  "name" varchar(80) NOT NULL,
  "request_id" uuid,
  "actor_user_id" uuid,
  "workspace_id" uuid,
  "outcome" varchar(20) NOT NULL,
  "source" varchar(40) NOT NULL,
  "properties" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "occurred_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "telemetry_events" ADD CONSTRAINT "telemetry_events_actor_user_id_users_id_fk" FOREIGN KEY ("actor_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "telemetry_events" ADD CONSTRAINT "telemetry_events_workspace_id_workspaces_id_fk" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id") ON DELETE set null ON UPDATE no action;
--> statement-breakpoint
CREATE INDEX "idx_telemetry_events_occurred_at" ON "telemetry_events" USING btree ("occurred_at");
--> statement-breakpoint
CREATE INDEX "idx_telemetry_events_name" ON "telemetry_events" USING btree ("name");
--> statement-breakpoint
CREATE INDEX "idx_telemetry_events_actor" ON "telemetry_events" USING btree ("actor_user_id");
