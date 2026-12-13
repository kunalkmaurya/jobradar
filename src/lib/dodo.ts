import { createHmac, timingSafeEqual } from 'node:crypto';

export function verifyDodoWebhook(body: string, headers: Headers): boolean {
  const secret = process.env.DODO_PAYMENTS_WEBHOOK_KEY;
  const id = headers.get('webhook-id');
  const timestamp = headers.get('webhook-timestamp');
  const signature = headers.get('webhook-signature');
  if (!secret || !id || !timestamp || !signature) return false;
  const seconds = Number(timestamp);
  if (!Number.isFinite(seconds) || Math.abs(Date.now() / 1000 - seconds) > 300) return false;
  const key = Buffer.from(secret.replace(/^whsec_/, ''), 'base64');
  if (!key.length) return false;
  const expected = createHmac('sha256', key).update(`${id}.${timestamp}.${body}`).digest();
  return signature.split(' ').some((part) => {
    if (!part.startsWith('v1,')) return false;
    const received = Buffer.from(part.slice(3), 'base64');
    return received.length === expected.length && timingSafeEqual(received, expected);
  });
}

export async function createDodoCheckout(user: { id: string; email: string; name: string }) {
  const apiKey = process.env.DODO_PAYMENTS_API_KEY;
  const productId = process.env.DODO_PRO_PRODUCT_ID;
  if (!apiKey || !productId) throw new Error('Dodo test-mode checkout is not configured');
  const appUrl = process.env.NEXT_PUBLIC_APP_URL;
  if (!appUrl) throw new Error('NEXT_PUBLIC_APP_URL is required');
  const response = await fetch('https://test.dodopayments.com/checkouts', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      product_cart: [{ product_id: productId, quantity: 1 }],
      customer: { email: user.email, name: user.name || user.email },
      metadata: { job_radar_user_id: user.id },
      return_url: `${appUrl.replace(/\/$/, '')}/pay?checkout=returned`,
    }),
    cache: 'no-store',
  });
  if (!response.ok) throw new Error(`Dodo checkout failed: ${response.status}`);
  const result = (await response.json()) as { checkout_url?: string };
  if (!result.checkout_url?.startsWith('https://test.checkout.dodopayments.com/')) {
    throw new Error('Dodo did not return a valid test checkout URL');
  }
  return result.checkout_url;
}
