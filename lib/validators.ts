import { z } from 'zod';

export const chatRequestSchema = z.object({
  message:      z.string().min(1).max(1000),
  sessionToken: z.string().uuid().optional(),
  language:     z.enum(['en','hi','mr','ta','te','bn','gu']).default('en'),
});

export const eligibilitySchema = z.object({
  age:          z.enum(['under_18','18_25','26_45','46_plus']),
  citizenship:  z.enum(['citizen_birth','citizen_naturalized','permanent_resident','non_citizen']),
  residency:    z.enum(['yes','recently_moved']),
  country:      z.string().length(2).default('IN'),
});

export const glossarySearchSchema = z.object({
  query:    z.string().max(100).optional(),
  category: z.enum(['Voting','Registration','System','Administration','Candidates','Legal']).optional(),
  page:     z.coerce.number().int().min(1).default(1),
  limit:    z.coerce.number().int().min(1).max(50).default(20),
});
