import { z } from 'zod';

export const registerSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Full name must be at least 2 characters'),
  countryCode: z.string().trim().min(2, 'Country code is required'),
  mobile: z
    .string()
    .trim()
    .refine(
      (val) => val.replace(/\D/g, '').length >= 8,
      'Enter a valid mobile number (at least 8 digits)',
    ),
  primaryIntent: z.enum(['HOST_AND_GUEST', 'GUEST_INVITE', 'VENDOR_PARTNER']),
});

export const otpSchema = z.object({
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, 'Enter all 6 numeric digits of the OTP'),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type OtpInput = z.infer<typeof otpSchema>;
