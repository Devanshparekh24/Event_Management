import { z } from 'zod';

export const hostEventSchema = z.object({
  typeKey: z.enum(['WEDDING', 'ANNIVERSARY', 'BIRTHDAY', 'HOUSEWARMING']),
  title: z.string().trim().min(3, 'Event name must be at least 3 characters'),
  city: z.string().trim().min(2, 'Host city is required'),
  dates: z.string().trim().min(3, 'Event dates are required'),
  venue: z.string().trim().min(3, 'Primary venue is required'),
  includeStarterSubEvents: z.boolean().optional(),
});

export const hostEventsBatchSchema = z
  .array(hostEventSchema)
  .min(1, 'Add at least one event');

export const subEventSchema = z.object({
  name: z.string().trim().min(3, 'Sub-event name is required'),
  date: z.string().trim().min(2, 'Date is required (e.g., 28 Jan)'),
  time: z.string().trim().min(2, 'Start time is required'),
  venueArea: z.string().trim().min(2, 'Venue area is required'),
  dress: z.string().trim().min(2, 'Dress code is required'),
  expectedPax: z.preprocess((val) => {
    if (val === '' || val === null || val === undefined) return undefined;
    const n = Number(String(val).trim());
    return Number.isNaN(n) ? val : n;
  }, z.number().int('Pax must be a whole number').min(0, 'Pax cannot be negative').max(50000, 'Max 50,000 Pax').optional()),
  meals: z.array(z.string()).min(1, 'Select at least one meal session'),
});

export type HostEventInput = z.infer<typeof hostEventSchema>;
export type SubEventInput = z.infer<typeof subEventSchema>;
