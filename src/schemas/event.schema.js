import { z } from 'zod';

export const hostEventSchema = z.object({
  typeKey: z.enum(['WEDDING', 'ANNIVERSARY', 'BIRTHDAY', 'HOUSEWARMING']),
  title: z.string().trim().min(3, 'Event name must be at least 3 characters'),
  city: z.string().trim().min(2, 'Host city is required'),
  dates: z.string().trim().min(3, 'Event dates are required'),
  venue: z.string().trim().min(3, 'Primary venue is required'),
});

export const subEventSchema = z.object({
  name: z.string().trim().min(3, 'Sub-event name is required'),
  date: z.string().trim().min(2, 'Date is required (e.g., 28 Jan)'),
  time: z.string().trim().min(2, 'Start time is required'),
  venueArea: z.string().trim().min(2, 'Venue area is required'),
  dress: z.string().trim().min(2, 'Dress code is required'),
  meals: z.array(z.string()).min(1, 'Select at least one meal session'),
});
