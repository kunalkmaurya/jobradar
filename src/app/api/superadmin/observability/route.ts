import { NextResponse } from 'next/server';
import { asc, count, desc, gte, isNotNull } from 'drizzle-orm';
import { db } from '@/db';
import { authEvents, jobs, publicJobs, users, workspaceMembers, workspaces } from '@/db/schema';
import { getSessionFromCookies, resolveUserRole } from '@/lib/auth';
import { getDeviceType } from '@/lib/authActivity';

export async function GET() {
  const startedAt = Date.now();
  const session = await getSessionFromCookies();
  if (session?.role !== 'superadmin') {
    return NextResponse.json(
      { success: false, error: { message: 'Super admin access required' } },
      { status: 403 }
    );
  }

  try {
    const now = Date.now();
    const sevenDaysAgo = new Date(now - 7 * 24 * 60 * 60 * 1000);
    const oneDayAgo = new Date(now - 24 * 60 * 60 * 1000);
    const [allUsers, recentUsers, totalJobs, sharedJobs, totalWorkspaces, totalMembers, newUsers] =
      await Promise.all([
        db
          .select({
            id: users.id,
            email: users.email,
            name: users.name,
            role: users.role,
            createdAt: users.createdAt,
          })
          .from(users),
        db
          .select({
            id: users.id,
            email: users.email,
            name: users.name,
            role: users.role,
            createdAt: users.createdAt,
          })
          .from(users)
          .orderBy(desc(users.createdAt))
          .limit(12),
        db.select({ value: count() }).from(jobs),
        db.select({ value: count() }).from(publicJobs),
        db.select({ value: count() }).from(workspaces),
        db.select({ value: count() }).from(workspaceMembers),
        db.select({ value: count() }).from(users).where(gte(users.createdAt, sevenDaysAgo)),
      ]);

    let auditAvailable = true;
    let recentSignIns: Array<{
      id: string;
      email: string;
      method: string;
      ipAddress: string | null;
      device: string | null;
      createdAt: Date;
    }> = [];
    let signInsLast24Hours = [{ value: 0 }];
    let methodCounts: Array<{ method: string; value: number }> = [];
    let weeklySignIns: Array<{ createdAt: Date }> = [];
    let firstDevices: Array<{ userId: string | null; device: string | null }> = [];
    let lastDevices: Array<{
      userId: string | null;
      device: string | null;
      userAgent: string | null;
    }> = [];

    try {
      [recentSignIns, signInsLast24Hours, methodCounts, weeklySignIns, firstDevices, lastDevices] =
        await Promise.all([
          db
            .select({
              id: authEvents.id,
              email: authEvents.email,
              method: authEvents.method,
              ipAddress: authEvents.ipAddress,
              device: authEvents.device,
              createdAt: authEvents.createdAt,
            })
            .from(authEvents)
            .orderBy(desc(authEvents.createdAt))
            .limit(50),
          db
            .select({ value: count() })
            .from(authEvents)
            .where(gte(authEvents.createdAt, oneDayAgo)),
          db
            .select({ method: authEvents.method, value: count() })
            .from(authEvents)
            .groupBy(authEvents.method),
          db
            .select({ createdAt: authEvents.createdAt })
            .from(authEvents)
            .where(gte(authEvents.createdAt, sevenDaysAgo)),
          db
            .selectDistinctOn([authEvents.userId], {
              userId: authEvents.userId,
              device: authEvents.device,
            })
            .from(authEvents)
            .where(isNotNull(authEvents.userId))
            .orderBy(authEvents.userId, asc(authEvents.createdAt)),
          db
            .selectDistinctOn([authEvents.userId], {
              userId: authEvents.userId,
              device: authEvents.device,
              userAgent: authEvents.userAgent,
            })
            .from(authEvents)
            .where(isNotNull(authEvents.userId))
            .orderBy(authEvents.userId, desc(authEvents.createdAt)),
        ]);
    } catch (auditError) {
      auditAvailable = false;
      console.warn('Sign-in audit data is unavailable:', auditError);
    }

    const roles = allUsers.reduce(
      (summary, user) => {
        const role = resolveUserRole(user.email, user.role);
        summary[role] += 1;
        return summary;
      },
      { user: 0, admin: 0, superadmin: 0 }
    );
    const signInsByMethod = methodCounts.reduce(
      (summary, item) => {
        summary[item.method] = Number(item.value || 0);
        return summary;
      },
      {} as Record<string, number>
    );
    const firstDeviceByUser = new Map(firstDevices.map((event) => [event.userId, event.device]));
    const lastDeviceByUser = new Map(lastDevices.map((event) => [event.userId, event.device]));
    const deviceTypes = { Desktop: 0, Phone: 0, Tablet: 0, Unknown: 0 };
    for (const event of lastDevices) deviceTypes[getDeviceType(event.userAgent)] += 1;
    const withDevices = (user: (typeof allUsers)[number]) => ({
      ...user,
      role: resolveUserRole(user.email, user.role),
      firstRecordedDevice: firstDeviceByUser.get(user.id) || null,
      lastSignInDevice: lastDeviceByUser.get(user.id) || null,
    });
    const activityLast7Days = Array.from({ length: 7 }, (_, index) => {
      const day = new Date(now);
      day.setUTCHours(0, 0, 0, 0);
      day.setUTCDate(day.getUTCDate() - (6 - index));
      const date = day.toISOString().slice(0, 10);
      return {
        date,
        accounts: allUsers.filter((user) => user.createdAt.toISOString().slice(0, 10) === date)
          .length,
        signIns: weeklySignIns.filter(
          (event) => event.createdAt.toISOString().slice(0, 10) === date
        ).length,
      };
    });

    return NextResponse.json(
      {
        success: true,
        data: {
          metrics: {
            totalUsers: allUsers.length,
            totalJobs: Number(totalJobs[0]?.value || 0),
            sharedJobs: Number(sharedJobs[0]?.value || 0),
            totalWorkspaces: Number(totalWorkspaces[0]?.value || 0),
            totalMembers: Number(totalMembers[0]?.value || 0),
            newUsersLast7Days: Number(newUsers[0]?.value || 0),
            signInsLast24Hours: Number(signInsLast24Hours[0]?.value || 0),
            signInsByMethod,
            deviceTypes,
            activityLast7Days,
            roles,
            health: {
              serverTime: new Date().toISOString(),
              queryDurationMs: Date.now() - startedAt,
              auditAvailable,
            },
          },
          recentUsers: recentUsers.map(withDevices),
          accounts: [...allUsers]
            .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
            .map(withDevices),
          recentSignIns,
        },
      },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error) {
    console.error('[API /api/superadmin/observability GET Error]:', error);
    return NextResponse.json(
      { success: false, error: { message: 'Unable to load observability data' } },
      { status: 500 }
    );
  }
}
