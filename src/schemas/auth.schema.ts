import { z } from 'zod';

const mobileField = z
  .string()
  .trim()
  .refine(
    (val) => val.replace(/\D/g, '').length >= 8,
    'Enter a valid mobile number (at least 8 digits)',
  );

export const loginOtpSchema = z.object({
  countryCode: z.string().trim().min(2, 'Country code is required'),
  mobile: mobileField,
});

export const loginPasswordSchema = z.object({
  countryCode: z.string().trim().optional(),
  mobile: mobileField,
  password: z.string().trim().min(1, 'Password is required'),
});

export const registerSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Full name must be at least 2 characters'),
  countryCode: z.string().trim().min(2, 'Country code is required'),
  mobile: mobileField,
  email: z
    .string()
    .trim()
    .refine(
      (val) => val.length === 0 || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
      'Enter a valid email address or leave blank',
    )
    .optional()
    .default(''),
  city: z.string().trim().min(2, 'City is required'),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters'),
  primaryIntent: z.enum(['HOST_AND_GUEST', 'GUEST_INVITE', 'VENDOR_PARTNER']),
});

export const otpSchema = z.object({
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, 'Enter all 6 numeric digits of the OTP'),
});

export type LoginOtpInput = z.infer<typeof loginOtpSchema>;
export type LoginPasswordInput = z.infer<typeof loginPasswordSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type OtpInput = z.infer<typeof otpSchema>;
