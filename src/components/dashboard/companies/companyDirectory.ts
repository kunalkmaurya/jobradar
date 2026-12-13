export type DirectoryJob = {
  id: string;
  company: string;
  role: string;
  location: string;
  link: string;
};

export type CompanyEntry = {
  name: string;
  roles: DirectoryJob[];
  locations: string[];
  categories: string[];
};

export function roleCategory(role: string): string {
  const value = role.toLowerCase();
  if (/design|ux|ui|product designer/.test(value)) return 'Design';
  if (/data|machine learning|\bml\b|\bai\b|analyst/.test(value)) return 'Data & AI';
  if (/product manager|product lead|product owner/.test(value)) return 'Product';
  if (/security|devops|sre|infrastructure|platform|cloud/.test(value)) return 'Platform & security';
  if (/engineer|developer|software|frontend|backend|full.stack/.test(value)) return 'Engineering';
  if (/sales|marketing|growth|customer|operations/.test(value)) return 'Business';
  return 'Other roles';
}

export function buildCompanyDirectory(jobs: DirectoryJob[]): CompanyEntry[] {
  const companies = new Map<string, CompanyEntry>();
  for (const job of jobs) {
    const name = job.company.trim();
    if (!name) continue;
    const key = name.toLocaleLowerCase();
    let entry = companies.get(key);
    if (!entry) {
      entry = { name, roles: [], locations: [], categories: [] };
      companies.set(key, entry);
    }
    entry.roles.push(job);
    const location = job.location?.trim();
    if (
      location &&
      !['N/A', 'Not Specified', 'Remote / Flexible'].includes(location) &&
      !entry.locations.includes(location)
    )
      entry.locations.push(location);
    const category = roleCategory(job.role);
    if (!entry.categories.includes(category)) entry.categories.push(category);
  }
  return [...companies.values()].sort((a, b) => a.name.localeCompare(b.name));
}
