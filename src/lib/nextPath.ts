export function validateNextPath(value: string | null | undefined): string {
  if (value && value.startsWith('/') && !value.startsWith('//') && !value.includes('\\'))
    return value;
  return '/dashboard';
}

export function resolveNextPath(search: string): string {
  return validateNextPath(new URLSearchParams(search).get('next'));
}
