import { z } from 'zod';

const isoDateSchema = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD format (e.g., 2026-12-23)');

export const hostEventSubEventSchema = z.object({
  name: z.string().trim().optional(),
  venueArea: z.string().trim().min(2, 'Venue place is required'),
  city: z.string().trim().min(2, 'City is required'),
  eventDate: isoDateSchema,
  fromDate: isoDateSchema,
  toDate: isoDateSchema,
  date: z.string().trim().optional(),
});

export const hostEventSchema = z.object({
  typeKey: z.string().trim().optional(),
  eventTypeId: z
    .number({ error: 'Select an event category' })
    .int()
    .positive('Select an event category'),
  title: z.string().trim().min(3, 'Event name must be at least 3 characters'),
  city: z.string().trim().optional(),
  dates: z.string().trim().optional(),
  venue: z.string().trim().optional(),
  includeStarterSubEvents: z.boolean().optional(),
  subEvents: z
    .array(hostEventSubEventSchema)
    .min(1, 'Add at least one sub-event detail'),
});

export const hostEventsBatchSchema = z
  .array(hostEventSchema)
  .min(1, 'Add at least one event');

export const subEventSchema = z.object({
  eventId: z.number().int().positive('Select a valid event').optional(),
  venuePlace: z.string().trim().min(2, 'Venue place is required'),
  city: z.string().trim().min(2, 'City is required'),
  eventDate: isoDateSchema,
  fromDate: isoDateSchema,
  toDate: isoDateSchema,
});

export type HostEventInput = z.infer<typeof hostEventSchema>;
export type SubEventInput = z.infer<typeof subEventSchema>;
