import { z } from 'zod';

export const adminJobSchema = z.object({
  company: z.string().trim().min(1).max(255),
  role: z.string().trim().min(1).max(255),
  link: z.url().refine((value) => /^https?:\/\//i.test(value), 'Use an HTTP or HTTPS URL'),
  location: z.string().trim().max(255).optional(),
  exp: z.string().trim().max(100).optional(),
});
