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

export const pickupTripSchema = z.object({
  batchCode: z
    .string()
    .trim()
    .min(2, 'Batch code is required (e.g. BATCH-04)'),
  direction: z
    .enum(['ARRIVAL PICKUP', 'DEPARTURE DROP'])
    .default('ARRIVAL PICKUP'),
  hub: z.string().trim().min(2, 'Pickup/drop hub is required'),
  tripDate: z.string().trim().min(2, 'Select or enter a date (e.g. 26 Jan)'),
  tripTime: z
    .string()
    .trim()
    .min(2, 'Select or enter a time (e.g. 10:30 AM)'),
  vehicleId: z.string().trim().optional().default(''),
  vehicle: z.string().trim().min(2, 'Vehicle type is required'),
  householdIds: z
    .array(z.string())
    .min(1, 'Select at least one guest group'),
  createdBy: z.string().trim().min(2, 'Creator name is required'),
});

export const vehicleSchema = z.object({
  name: z.string().trim().min(2, 'Vehicle model / name is required'),
  category: z.enum([
    'SUV / MPV',
    'Tempo Traveller',
    'Luxury Sedan',
    'Coach / Bus',
  ]),
  plateNo: z.string().trim().min(4, 'Enter a valid registration plate'),
  seats: z.coerce
    .number()
    .int('Seats must be a whole number')
    .min(1, 'At least 1 seat required')
    .max(60, 'Max 60 seats'),
  fuelType: z.enum(['Diesel', 'Petrol', 'CNG', 'EV']),
  acType: z.enum(['Dual AC', 'Climate Control', 'Standard AC', 'Non-AC']),
  color: z.string().trim().optional().default('White'),
  luggageCapacity: z.string().trim().optional().default('4 Bags'),
  driverName: z.string().trim().min(2, 'Assigned driver name is required'),
  driverPhone: z
    .string()
    .trim()
    .refine(
      (val) => val.replace(/\D/g, '').length >= 8,
      'Enter a valid driver mobile number',
    ),
  ownerAgency: z.string().trim().min(2, 'Fleet / agency name is required'),
  status: z
    .enum(['AVAILABLE', 'ON_TRIP', 'MAINTENANCE'])
    .default('AVAILABLE'),
  notes: z
    .string()
    .trim()
    .max(160, 'Keep notes under 160 chars')
    .optional()
    .default(''),
});

export type DispatchInput = z.infer<typeof dispatchSchema>;
export type PickupTripInput = z.infer<typeof pickupTripSchema>;
export type VehicleInput = z.infer<typeof vehicleSchema>;
