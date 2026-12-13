import { runScheduledDigest } from '@/lib/cronDigest';

export function GET(request: Request) {
  return runScheduledDigest(request, 'monthly');
}
