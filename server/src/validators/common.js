import mongoose from 'mongoose';
import { z } from 'zod';

export const objectId = z.string().refine((value) => mongoose.isValidObjectId(value), { message: 'Invalid id' });

export const idParams = z.object({ id: objectId });

/** Accepts an ISO date string, a Date, null or '' (treated as "clear this date"). */
export const optionalDate = z
  .union([z.literal(''), z.null(), z.coerce.date()])
  .transform((value) => (value === '' ? null : value))
  .refine((value) => value === null || !Number.isNaN(value.getTime()), { message: 'Invalid date' });

export const httpUrl = z
  .string()
  .trim()
  .max(500)
  .refine(
    (value) => {
      if (value === '') return true;
      try {
        const { protocol } = new URL(value);
        return protocol === 'http:' || protocol === 'https:';
      } catch {
        return false;
      }
    },
    { message: 'Must be a valid http(s) URL' },
  );
