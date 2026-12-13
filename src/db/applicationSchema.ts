import { pgTable, uuid, varchar, text, timestamp, uniqueIndex, index } from 'drizzle-orm/pg-core';
import { publicJobs, users } from './schema';

export const jobApplications = pgTable(
  'job_applications',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    publicJobId: uuid('public_job_id')
      .references(() => publicJobs.id, { onDelete: 'cascade' })
      .notNull(),
    userId: uuid('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    resumeFileName: varchar('resume_file_name', { length: 255 }).notNull(),
    resumePdfBase64: text('resume_pdf_base64').notNull(),
    coverNote: text('cover_note').default('').notNull(),
    status: varchar('status', { length: 30 }).default('new').notNull(),
    reviewerNotes: text('reviewer_notes').default('').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('idx_job_applications_user_job').on(table.userId, table.publicJobId),
    index('idx_job_applications_job_id').on(table.publicJobId),
    index('idx_job_applications_status').on(table.status),
    index('idx_job_applications_created_at').on(table.createdAt),
  ]
);

export type JobApplication = typeof jobApplications.$inferSelect;
