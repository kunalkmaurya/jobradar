export function getVisitorCountry(request: Request): string | null {
  if (process.env.VERCEL !== '1') return null;
  const country = request.headers.get('x-vercel-ip-country')?.trim().toUpperCase();
  if (!country || !/^[A-Z]{2}$/.test(country) || country === 'XX') return null;
  return country;
}
