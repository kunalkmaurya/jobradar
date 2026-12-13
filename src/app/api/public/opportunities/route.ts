import { desc, isNull } from 'drizzle-orm';
import { db } from '@/db';
import { publicJobs } from '@/db/schema';

export async function GET() {
  try {
    const jobs = await db
      .select({
        id: publicJobs.id,
        company: publicJobs.company,
        role: publicJobs.role,
        location: publicJobs.location,
        link: publicJobs.link,
      })
      .from(publicJobs)
      .where(isNull(publicJobs.workspaceId))
      .orderBy(desc(publicJobs.createdAt))
      .limit(3);
    return Response.json(
      { jobs },
      { headers: { 'Cache-Control': 'public, max-age=60, s-maxage=300' } }
    );
  } catch {
    return Response.json({ error: 'Could not load openings' }, { status: 503 });
  }
}
