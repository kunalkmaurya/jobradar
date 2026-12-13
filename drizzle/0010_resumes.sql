CREATE TABLE IF NOT EXISTS "resumes" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "user_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "title" varchar(120) NOT NULL,
  "role" varchar(80) NOT NULL,
  "file_name" varchar(255) NOT NULL,
  "file_size" integer NOT NULL,
  "pdf_base64" text NOT NULL,
  "share_token" varchar(64) NOT NULL,
  "created_at" timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS "idx_resumes_user_id" ON "resumes"("user_id");
CREATE UNIQUE INDEX IF NOT EXISTS "idx_resumes_share_token" ON "resumes"("share_token");
