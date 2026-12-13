CREATE TABLE IF NOT EXISTS "job_applications" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "public_job_id" uuid NOT NULL REFERENCES "public_jobs"("id") ON DELETE CASCADE,
  "user_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "resume_file_name" varchar(255) NOT NULL,
  "resume_pdf_base64" text NOT NULL,
  "cover_note" text NOT NULL DEFAULT '',
  "status" varchar(30) NOT NULL DEFAULT 'new',
  "reviewer_notes" text NOT NULL DEFAULT '',
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS "idx_job_applications_user_job" ON "job_applications"("user_id", "public_job_id");
CREATE INDEX IF NOT EXISTS "idx_job_applications_job_id" ON "job_applications"("public_job_id");
CREATE INDEX IF NOT EXISTS "idx_job_applications_status" ON "job_applications"("status");
CREATE INDEX IF NOT EXISTS "idx_job_applications_created_at" ON "job_applications"("created_at");
