import { extractJobDetails } from './ai';
import { BillingError, billingEnabled, refundAiCredit, reserveAiCredit } from './billing';

export async function extractWithCredit(
  scrapedText: string,
  url: string,
  isFallback: boolean,
  userId?: string,
  bypassBilling = false
) {
  if (billingEnabled() && !bypassBilling && !userId && !isFallback) {
    throw new BillingError('SUBSCRIPTION_REQUIRED');
  }
  const reservation = userId && !isFallback ? await reserveAiCredit(userId) : null;
  try {
    const result = await extractJobDetails(scrapedText, url, isFallback);
    if (result.role === 'Review Role (Manual Check)' && reservation && userId) {
      await refundAiCredit(userId, reservation);
    }
    return result;
  } catch (error) {
    if (reservation && userId) await refundAiCredit(userId, reservation);
    throw error;
  }
}
