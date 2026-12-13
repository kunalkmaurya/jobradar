const routes = new Set([
  '/feed',
  '/profile',
  '/pod',
  '/join',
  '/superadmin',
  '/superadmin/accounts',
  '/superadmin/access',
  '/superadmin/usage',
  '/superadmin/operations',
  '/dashboard/dashboard',
  '/dashboard/pod',
  '/dashboard/feed',
  '/dashboard/analytics',
  '/dashboard/settings',
  '/dashboard/profile',
]);

export function isTrackableRoute(route: string): boolean {
  return routes.has(route);
}
