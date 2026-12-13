import { db } from '@/db';
import { authEvents } from '@/db/schema';
import { getVisitorCountry } from '@/lib/visitorCountry';

type AuthMethod = 'password' | 'google';

export type DeviceType = 'Desktop' | 'Phone' | 'Tablet' | 'Unknown';

export function getDeviceType(userAgent: string | null): DeviceType {
  if (!userAgent) return 'Unknown';
  if (/iPad|Tablet/i.test(userAgent) || (/Android/i.test(userAgent) && !/Mobile/i.test(userAgent)))
    return 'Tablet';
  if (/iPhone|iPod|Android|Mobile/i.test(userAgent)) return 'Phone';
  if (/Macintosh|Windows|Linux|CrOS/i.test(userAgent)) return 'Desktop';
  return 'Unknown';
}

function describeDevice(userAgent: string): string {
  if (!userAgent) return 'Unknown device';
  const platform = /iPhone|iPad|iPod/i.test(userAgent)
    ? 'iOS'
    : /Android/i.test(userAgent)
      ? 'Android'
      : /Macintosh/i.test(userAgent)
        ? 'macOS'
        : /Windows/i.test(userAgent)
          ? 'Windows'
          : /Linux/i.test(userAgent)
            ? 'Linux'
            : 'Unknown OS';
  const browser = /Edg\//i.test(userAgent)
    ? 'Edge'
    : /Chrome\//i.test(userAgent)
      ? 'Chrome'
      : /Firefox\//i.test(userAgent)
        ? 'Firefox'
        : /Safari\//i.test(userAgent)
          ? 'Safari'
          : 'Unknown browser';
  return `${browser} on ${platform}`;
}

function getIpAddress(request: Request): string | null {
  const forwarded = request.headers.get('x-forwarded-for');
  return forwarded?.split(',')[0]?.trim() || request.headers.get('x-real-ip');
}

export async function recordSignIn(
  request: Request,
  event: { userId: string; email: string; method: AuthMethod }
) {
  if (!process.env.DATABASE_URL) return;
  const userAgent = request.headers.get('user-agent') || '';
  try {
    await db.insert(authEvents).values({
      ...event,
      ipAddress: getIpAddress(request),
      countryCode: getVisitorCountry(request),
      userAgent: userAgent || null,
      device: describeDevice(userAgent),
    });
  } catch (error) {
    console.warn('Sign-in audit event could not be recorded:', error);
  }
}
