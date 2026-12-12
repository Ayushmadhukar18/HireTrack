import { z } from 'zod';
import { EMPLOYMENT_TYPES, PRIORITIES, SOURCES, STATUSES, WORK_TYPES } from '../constants.js';
import { httpUrl, optionalDate } from './common.js';

const salary = z.union([z.null(), z.literal('').transform(() => null), z.coerce.number().min(0).max(10_000_000)]);

const fields = {
  company: z.string().trim().min(1, 'Company is required').max(100),
  position: z.string().trim().min(1, 'Position is required').max(120),
  location: z.string().trim().max(100),
  workType: z.enum(WORK_TYPES),
  employmentType: z.enum(EMPLOYMENT_TYPES),
  status: z.enum(STATUSES),
  priority: z.enum(PRIORITIES),
  source: z.enum(SOURCES),
  salaryMin: salary,
  salaryMax: salary,
  currency: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]{3}$/, 'Use a 3-letter currency code'),
  jobUrl: httpUrl,
  appliedAt: optionalDate,
  followUpAt: optionalDate,
  followUpNote: z.string().trim().max(200),
  contactName: z.string().trim().max(80),
  contactEmail: z.union([z.literal(''), z.string().trim().toLowerCase().pipe(z.email('Enter a valid email'))]),
  notes: z.string().max(5000),
  tags: z
    .array(z.string().trim().toLowerCase().min(1).max(24))
    .max(10, 'At most 10 tags')
    .transform((tags) => [...new Set(tags)]),
};

const salaryRangeIsValid = (data) =>
  data.salaryMin == null || data.salaryMax == null || data.salaryMax >= data.salaryMin;
const salaryRangeIssue = { message: 'Max salary must be greater than or equal to min salary', path: ['salaryMax'] };

export const createApplicationSchema = z
  .object({
    ...Object.fromEntries(Object.entries(fields).map(([key, schema]) => [key, schema.optional()])),
    company: fields.company,
    position: fields.position,
  })
  .strict()
  .refine(salaryRangeIsValid, salaryRangeIssue);

export const updateApplicationSchema = z
  .object(fields)
  .partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, { message: 'Nothing to update' })
  .refine(salaryRangeIsValid, salaryRangeIssue);

export const moveApplicationSchema = z.object({
  status: z.enum(STATUSES),
  index: z.coerce.number().int().min(0),
});

const csv = (allowed) =>
  z
    .string()
    .transform((value) =>
      value
        .split(',')
        .map((v) => v.trim())
        .filter(Boolean),
    )
    .pipe(z.array(z.enum(allowed)));

export const listApplicationsQuery = z.object({
  q: z.string().trim().max(100).optional(),
  status: csv(STATUSES).optional(),
  priority: csv(PRIORITIES).optional(),
  workType: csv(WORK_TYPES).optional(),
  source: csv(SOURCES).optional(),
  sort: z
    .enum([
      'createdAt',
      '-createdAt',
      'appliedAt',
      '-appliedAt',
      'company',
      '-company',
      'updatedAt',
      '-updatedAt',
      'followUpAt',
      '-followUpAt',
    ])
    .default('-createdAt'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(200).default(20),
});

export const remindersQuery = z.object({
  days: z.coerce.number().int().min(1).max(90).default(14),
});
