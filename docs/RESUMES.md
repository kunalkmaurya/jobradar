# Resume library

Apply `drizzle/0010_resumes.sql` to the app database before using the Resume tab. The migration adds a per-user resume table with PDF content and a unique share token.

Users can upload up to 20 PDFs, each no larger than 2 MB. They name each version and give it a role category. The dashboard lists those categories across the top and previews the selected PDF. The public URL `/resume/<token>` opens that version without sign-in. The token is randomly generated; deleting the resume removes the file and invalidates the URL.

PDF bytes are stored as base64 in PostgreSQL. The list endpoint returns metadata only. Private PDF requests require the owning user's session. Public pages and PDF responses ask search engines not to index them; anyone who has a public URL can still view that resume.
