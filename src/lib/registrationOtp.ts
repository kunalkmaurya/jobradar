import { createHmac, randomInt, timingSafeEqual } from 'node:crypto';

export const OTP_LIFETIME_MS = 10 * 60 * 1000;
export const OTP_RESEND_WAIT_MS = 60 * 1000;
export const OTP_MAX_ATTEMPTS = 5;

function secret() {
  const value = process.env.JWT_SECRET;
  if (!value || value.length < 32)
    throw new Error('JWT_SECRET must be configured for registration');
  return value;
}

export function generateRegistrationCode() {
  return randomInt(0, 1_000_000).toString().padStart(6, '0');
}

export function hashRegistrationCode(email: string, code: string) {
  return createHmac('sha256', secret()).update(`register:${email}:${code}`).digest('hex');
}

export function matchesRegistrationCode(email: string, code: string, storedHash: string) {
  const expected = Buffer.from(hashRegistrationCode(email, code), 'hex');
  const actual = Buffer.from(storedHash, 'hex');
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}
