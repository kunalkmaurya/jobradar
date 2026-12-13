import { getSessionFromCookies } from '@/lib/auth';
import { recordTelemetry } from '@/lib/telemetry';
import { isTrackableRoute } from '@/lib/trackableRoutes';

export async function POST(request: Request) {
  const session = await getSessionFromCookies();
  if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 });

  let route: unknown;
  try {
    ({ route } = await request.json());
  } catch {
    return Response.json({ error: 'Invalid request' }, { status: 400 });
  }
  if (typeof route !== 'string' || !isTrackableRoute(route)) {
    return Response.json({ error: 'Invalid route' }, { status: 400 });
  }
  if (route.startsWith('/superadmin') && session.role !== 'superadmin') {
    return Response.json({ error: 'Forbidden' }, { status: 403 });
  }

  await recordTelemetry({
    name: 'route_viewed',
    actorUserId: session.sub,
    outcome: 'success',
    source: 'navigation',
    properties: { route },
  });
  return new Response(null, { status: 204 });
}
