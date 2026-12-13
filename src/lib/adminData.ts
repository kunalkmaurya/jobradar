import { and, count, desc, eq, gte, isNull, sql } from 'drizzle-orm';
import { db } from '@/db';
import { jobApplications } from '@/db/applicationSchema';
import { publicJobs, users } from '@/db/schema';

export async function getAdminJobs() {
  const rows = await db
    .select({
      id: publicJobs.id,
      company: publicJobs.company,
      role: publicJobs.role,
      link: publicJobs.link,
      location: publicJobs.location,
      exp: publicJobs.exp,
      source: publicJobs.source,
      createdAt: publicJobs.createdAt,
    })
    .from(publicJobs)
    .where(isNull(publicJobs.workspaceId))
    .orderBy(desc(publicJobs.createdAt));
  return rows.map((job) => ({ ...job, createdAt: job.createdAt.toISOString() }));
}

export async function getAdminApplications() {
  const rows = await db
    .select({
      id: jobApplications.id,
      status: jobApplications.status,
      coverNote: jobApplications.coverNote,
      reviewerNotes: jobApplications.reviewerNotes,
      resumeFileName: jobApplications.resumeFileName,
      createdAt: jobApplications.createdAt,
      candidateName: users.name,
      candidateEmail: users.email,
      jobId: publicJobs.id,
      role: publicJobs.role,
      company: publicJobs.company,
    })
    .from(jobApplications)
    .innerJoin(users, eq(jobApplications.userId, users.id))
    .innerJoin(publicJobs, eq(jobApplications.publicJobId, publicJobs.id))
    .where(isNull(publicJobs.workspaceId))
    .orderBy(desc(jobApplications.createdAt));
  return rows.map((application) => ({
    ...application,
    createdAt: application.createdAt.toISOString(),
  }));
}

export async function getAdminOverview() {
  const [[jobs], [recent], [applications], [newApplications], [adminJobs]] = await Promise.all([
    db.select({ value: count() }).from(publicJobs).where(isNull(publicJobs.workspaceId)),
    db
      .select({ value: count() })
      .from(publicJobs)
      .where(
        and(
          isNull(publicJobs.workspaceId),
          gte(publicJobs.createdAt, sql`now() - interval '7 days'`)
        )
      ),
    db
      .select({ value: count() })
      .from(jobApplications)
      .innerJoin(publicJobs, eq(jobApplications.publicJobId, publicJobs.id))
      .where(isNull(publicJobs.workspaceId)),
    db
      .select({ value: count() })
      .from(jobApplications)
      .innerJoin(publicJobs, eq(jobApplications.publicJobId, publicJobs.id))
      .where(and(isNull(publicJobs.workspaceId), eq(jobApplications.status, 'new'))),
    db
      .select({ value: count() })
      .from(publicJobs)
      .where(and(isNull(publicJobs.workspaceId), eq(publicJobs.source, 'admin'))),
  ]);
  return {
    jobs: Number(jobs.value),
    recent: Number(recent.value),
    applications: Number(applications.value),
    newApplications: Number(newApplications.value),
    adminJobs: Number(adminJobs.value),
  };
}
