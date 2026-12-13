import {
  pgTable,
  uuid,
  varchar,
  text,
  timestamp,
  date,
  boolean,
  integer,
  uniqueIndex,
  index,
  jsonb,
} from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// Users Table (Personal Account & Role Isolation)
export const users = pgTable(
  'users',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    email: varchar('email', { length: 255 }).notNull().unique(),
    name: varchar('name', { length: 255 }),
    image: text('image'),
    role: varchar('role', { length: 50 }).default('user').notNull(), // 'admin' | 'user'
    passwordHash: text('password_hash'),
    resetPasswordToken: text('reset_password_token'),
    resetPasswordExpires: timestamp('reset_password_expires', { withTimezone: true }),
    jobDigestFrequency: varchar('job_digest_frequency', { length: 20 }).default('none').notNull(),
    telegramChatId: varchar('telegram_chat_id', { length: 100 }),
    ingestToken: varchar('ingest_token', { length: 64 }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('idx_users_email').on(table.email),
    uniqueIndex('idx_users_ingest_token').on(table.ingestToken),
    index('idx_users_telegram_chat_id').on(table.telegramChatId),
    index('idx_users_reset_password_token').on(table.resetPasswordToken),
  ]
);

export const billingSubscriptions = pgTable(
  'billing_subscriptions',
  {
    userId: uuid('user_id')
      .primaryKey()
      .references(() => users.id, { onDelete: 'cascade' }),
    providerSubscriptionId: varchar('provider_subscription_id', { length: 100 }).unique(),
    providerCustomerId: varchar('provider_customer_id', { length: 100 }),
    status: varchar('status', { length: 30 }).default('pending').notNull(),
    periodStart: timestamp('period_start', { withTimezone: true }),
    periodEnd: timestamp('period_end', { withTimezone: true }),
    creditsUsed: integer('credits_used').default(0).notNull(),
    dailyCreditsUsed: integer('daily_credits_used').default(0).notNull(),
    dailyCreditsDate: varchar('daily_credits_date', { length: 10 }),
    lastEventAt: timestamp('last_event_at', { withTimezone: true }),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('idx_billing_subscription_provider').on(table.providerSubscriptionId)]
);

export const billingEvents = pgTable('billing_events', {
  id: varchar('id', { length: 120 }).primaryKey(),
  type: varchar('type', { length: 80 }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const resumes = pgTable(
  'resumes',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    title: varchar('title', { length: 120 }).notNull(),
    role: varchar('role', { length: 80 }).notNull(),
    fileName: varchar('file_name', { length: 255 }).notNull(),
    fileSize: integer('file_size').notNull(),
    pdfBase64: text('pdf_base64').notNull(),
    shareToken: varchar('share_token', { length: 64 }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('idx_resumes_user_id').on(table.userId),
    uniqueIndex('idx_resumes_share_token').on(table.shareToken),
  ]
);

// Workspaces / Job Pods Table (Collaborative Cohorts)
export const workspaces = pgTable(
  'workspaces',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    name: varchar('name', { length: 255 }).notNull(),
    ownerId: uuid('owner_id').references(() => users.id, { onDelete: 'cascade' }),
    inviteCode: varchar('invite_code', { length: 64 }).notNull().unique(),
    memberLimit: integer('member_limit').default(6).notNull(),
    telegramChatId: varchar('telegram_chat_id', { length: 100 }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('idx_workspaces_invite_code').on(table.inviteCode),
    index('idx_workspaces_owner_id').on(table.ownerId),
    index('idx_workspaces_telegram_chat_id').on(table.telegramChatId),
  ]
);

// Workspace Members Table
export const workspaceMembers = pgTable(
  'workspace_members',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    workspaceId: uuid('workspace_id')
      .references(() => workspaces.id, { onDelete: 'cascade' })
      .notNull(),
    userId: uuid('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    role: varchar('role', { length: 32 }).default('member').notNull(), // 'owner' | 'member'
    joinedAt: timestamp('joined_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('idx_workspace_members_user_ws').on(table.workspaceId, table.userId),
    index('idx_workspace_members_user_id').on(table.userId),
    index('idx_workspace_members_ws_id').on(table.workspaceId),
  ]
);

// Public & Pod Jobs Table (Shared Community / Cohort Pool)
export const publicJobs = pgTable(
  'public_jobs',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    workspaceId: uuid('workspace_id').references(() => workspaces.id, { onDelete: 'cascade' }),
    submittedByName: varchar('submitted_by_name', { length: 255 }),
    company: varchar('company', { length: 255 }).notNull(),
    role: varchar('role', { length: 255 }).notNull(),
    link: text('link').notNull(),
    location: varchar('location', { length: 255 }).default('N/A').notNull(),
    exp: varchar('exp', { length: 100 }).default('N/A').notNull(),
    source: varchar('source', { length: 50 }).default('admin').notNull(), // 'admin' | 'telegram'
    postedBy: uuid('posted_by').references(() => users.id, { onDelete: 'set null' }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('idx_public_jobs_link').on(table.link),
    index('idx_public_jobs_workspace_id').on(table.workspaceId),
    index('idx_public_jobs_created_at').on(table.createdAt),
    index('idx_public_jobs_posted_by').on(table.postedBy),
  ]
);

// Jobs Table (User-Specific Private Tracking Entity)
export const jobs = pgTable(
  'jobs',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    publicJobId: uuid('public_job_id').references(() => publicJobs.id, { onDelete: 'set null' }),
    company: varchar('company', { length: 255 }).notNull(),
    role: varchar('role', { length: 255 }).notNull(),
    link: text('link').notNull(),
    location: varchar('location', { length: 255 }).default('N/A').notNull(),
    exp: varchar('exp', { length: 100 }).default('N/A').notNull(),
    status: varchar('status', { length: 50 }).default('Saved').notNull(), // Saved, Applied, Interviewing, Offer, Rejected, Archived
    notes: text('notes').default('').notNull(),
    followUpDate: date('follow_up_date'),
    appliedAt: timestamp('applied_at', { withTimezone: true }),
    isImportant: boolean('is_important').default(false),
    referralStatus: varchar('referral_status', { length: 50 }).default('none'), // none, asked, received, declined
    referrerName: varchar('referrer_name', { length: 255 }),
    referrerContact: varchar('referrer_contact', { length: 255 }),
    referralNotes: text('referral_notes').default(''),
    source: varchar('source', { length: 50 }).default('telegram').notNull(), // telegram, manual, bookmarklet, feed
    userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('idx_jobs_user_link').on(table.userId, table.link),
    index('idx_jobs_user_id').on(table.userId),
    index('idx_jobs_status').on(table.status),
    index('idx_jobs_user_status').on(table.userId, table.status),
    index('idx_jobs_created_at').on(table.createdAt),
    index('idx_jobs_applied_at').on(table.appliedAt),
    index('idx_jobs_public_job_id').on(table.publicJobId),
  ]
);

export const authEvents = pgTable(
  'auth_events',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id').references(() => users.id, { onDelete: 'set null' }),
    email: varchar('email', { length: 255 }).notNull(),
    method: varchar('method', { length: 32 }).notNull(),
    ipAddress: varchar('ip_address', { length: 64 }),
    countryCode: varchar('country_code', { length: 2 }),
    userAgent: text('user_agent'),
    device: varchar('device', { length: 255 }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('idx_auth_events_created_at').on(table.createdAt),
    index('idx_auth_events_user_id').on(table.userId),
    index('idx_auth_events_method').on(table.method),
    index('idx_auth_events_country_code').on(table.countryCode),
  ]
);

export const pendingRegistrations = pgTable('pending_registrations', {
  email: varchar('email', { length: 255 }).primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  passwordHash: text('password_hash').notNull(),
  codeHash: varchar('code_hash', { length: 64 }).notNull(),
  attempts: integer('attempts').default(0).notNull(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  sentAt: timestamp('sent_at', { withTimezone: true }).defaultNow().notNull(),
});

export const digestDeliveries = pgTable(
  'digest_deliveries',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    frequency: varchar('frequency', { length: 10 }).notNull(),
    periodKey: varchar('period_key', { length: 20 }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    sentAt: timestamp('sent_at', { withTimezone: true }),
  },
  (table) => [
    uniqueIndex('idx_digest_deliveries_user_period').on(
      table.userId,
      table.frequency,
      table.periodKey
    ),
  ]
);

export const telemetryEvents = pgTable(
  'telemetry_events',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    schemaVersion: integer('schema_version').default(1).notNull(),
    name: varchar('name', { length: 80 }).notNull(),
    requestId: uuid('request_id'),
    actorUserId: uuid('actor_user_id').references(() => users.id, { onDelete: 'set null' }),
    workspaceId: uuid('workspace_id').references(() => workspaces.id, { onDelete: 'set null' }),
    outcome: varchar('outcome', { length: 20 }).notNull(),
    source: varchar('source', { length: 40 }).notNull(),
    properties: jsonb('properties')
      .$type<Record<string, string | number | boolean>>()
      .default({})
      .notNull(),
    occurredAt: timestamp('occurred_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('idx_telemetry_events_occurred_at').on(table.occurredAt),
    index('idx_telemetry_events_name').on(table.name),
    index('idx_telemetry_events_actor').on(table.actorUserId),
  ]
);

// Drizzle Relations
export const usersRelations = relations(users, ({ many }) => ({
  jobs: many(jobs),
  resumes: many(resumes),
  publicJobs: many(publicJobs),
  ownedWorkspaces: many(workspaces),
  workspaceMemberships: many(workspaceMembers),
}));

export const workspacesRelations = relations(workspaces, ({ one, many }) => ({
  owner: one(users, {
    fields: [workspaces.ownerId],
    references: [users.id],
  }),
  members: many(workspaceMembers),
  publicJobs: many(publicJobs),
}));

export const workspaceMembersRelations = relations(workspaceMembers, ({ one }) => ({
  workspace: one(workspaces, {
    fields: [workspaceMembers.workspaceId],
    references: [workspaces.id],
  }),
  user: one(users, {
    fields: [workspaceMembers.userId],
    references: [users.id],
  }),
}));

export const publicJobsRelations = relations(publicJobs, ({ one, many }) => ({
  postedByUser: one(users, {
    fields: [publicJobs.postedBy],
    references: [users.id],
  }),
  workspace: one(workspaces, {
    fields: [publicJobs.workspaceId],
    references: [workspaces.id],
  }),
  trackedUserJobs: many(jobs),
}));

export const jobsRelations = relations(jobs, ({ one }) => ({
  user: one(users, {
    fields: [jobs.userId],
    references: [users.id],
  }),
  publicJob: one(publicJobs, {
    fields: [jobs.publicJobId],
    references: [publicJobs.id],
  }),
}));

// Export Types
export type Job = typeof jobs.$inferSelect;
export type NewJob = typeof jobs.$inferInsert;
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type PublicJob = typeof publicJobs.$inferSelect;
export type NewPublicJob = typeof publicJobs.$inferInsert;
export type Workspace = typeof workspaces.$inferSelect;
export type NewWorkspace = typeof workspaces.$inferInsert;
export type WorkspaceMember = typeof workspaceMembers.$inferSelect;
export type NewWorkspaceMember = typeof workspaceMembers.$inferInsert;
export type AuthEvent = typeof authEvents.$inferSelect;
export type NewAuthEvent = typeof authEvents.$inferInsert;
export type PendingRegistration = typeof pendingRegistrations.$inferSelect;
export type TelemetryEvent = typeof telemetryEvents.$inferSelect;
export type Resume = typeof resumes.$inferSelect;
