import { z } from 'zod';

export const dispatchSchema = z.object({
  driverName: z.string().trim().min(2, 'Driver name is required'),
  driverPhone: z
    .string()
    .trim()
    .refine(
      (val) => val.replace(/\D/g, '').length >= 8,
      'Enter a valid driver mobile number',
    ),
  plateNo: z
    .string()
    .trim()
    .min(4, 'Enter a valid vehicle plate number'),
});
