import { z } from 'zod';

const optionalNumber = z
  .string()
  .trim()
  .refine((v) => v === '' || (!Number.isNaN(Number(v)) && Number(v) >= 0), 'Enter a positive number');

const optionalUrl = z
  .string()
  .trim()
  .refine((v) => {
    if (!v) return true;
    try {
      return ['http:', 'https:'].includes(new URL(v).protocol);
    } catch {
      return false;
    }
  }, 'Enter a full URL starting with https://');

/** Form-level schema: every field is a string as typed; `toPayload` converts for the API. */
export const applicationFormSchema = z
  .object({
    company: z.string().trim().min(1, 'Company is required').max(100),
    position: z.string().trim().min(1, 'Position is required').max(120),
    status: z.string(),
    priority: z.string(),
    location: z.string().trim().max(100),
    workType: z.string(),
    employmentType: z.string(),
    source: z.string(),
    jobUrl: optionalUrl,
    salaryMin: optionalNumber,
    salaryMax: optionalNumber,
    currency: z
      .string()
      .trim()
      .regex(/^[A-Za-z]{3}$/, '3-letter code'),
    appliedAt: z.string(),
    followUpAt: z.string(),
    followUpNote: z.string().trim().max(200),
    contactName: z.string().trim().max(80),
    contactEmail: z.union([z.literal(''), z.email('Enter a valid email')]),
    notes: z.string().max(5000, 'Notes are limited to 5000 characters'),
    tags: z.string().refine((v) => v.split(',').filter((t) => t.trim()).length <= 10, 'At most 10 tags'),
  })
  .refine((d) => !d.salaryMin || !d.salaryMax || Number(d.salaryMax) >= Number(d.salaryMin), {
    path: ['salaryMax'],
    message: 'Must be at least the minimum',
  });

export const emptyForm = {
  company: '',
  position: '',
  status: 'applied',
  priority: 'medium',
  location: '',
  workType: 'remote',
  employmentType: 'full-time',
  source: 'linkedin',
  jobUrl: '',
  salaryMin: '',
  salaryMax: '',
  currency: 'USD',
  appliedAt: '',
  followUpAt: '',
  followUpNote: '',
  contactName: '',
  contactEmail: '',
  notes: '',
  tags: '',
};

const dateOnly = (v) => (v ? String(v).slice(0, 10) : '');

export function toFormValues(application) {
  if (!application) return emptyForm;
  return {
    ...emptyForm,
    ...Object.fromEntries(Object.keys(emptyForm).map((k) => [k, application[k] ?? emptyForm[k]])),
    salaryMin: application.salaryMin ?? '',
    salaryMax: application.salaryMax ?? '',
    appliedAt: dateOnly(application.appliedAt),
    followUpAt: dateOnly(application.followUpAt),
    tags: (application.tags ?? []).join(', '),
  };
}

export function toPayload(values) {
  return {
    ...values,
    salaryMin: values.salaryMin === '' ? null : Number(values.salaryMin),
    salaryMax: values.salaryMax === '' ? null : Number(values.salaryMax),
    currency: values.currency.toUpperCase(),
    appliedAt: values.appliedAt || null,
    followUpAt: values.followUpAt || null,
    tags: values.tags
      .split(',')
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean),
  };
}
