import { z } from 'zod';

export const householdSchema = z.object({
  groupName: z.string().trim().min(2, 'Household name is required'),
  captain: z.string().trim().min(2, 'Group captain name is required'),
  paxCount: z.coerce
    .number()
    .int('Pax must be a whole number')
    .min(1, 'At least 1 guest is required')
    .max(200, 'Max 200 guests per group'),
});
