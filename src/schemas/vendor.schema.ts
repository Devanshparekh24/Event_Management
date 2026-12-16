import { z } from 'zod';

export const vendorQuickAddSchema = z.object({
  category: z.string().trim().min(2, 'Select a service category'),
  name: z.string().trim().min(2, 'Vendor / agency name is required'),
  quote: z.coerce
    .number()
    .min(1000, 'Quote must be at least ₹1,000'),
});

export const vendorProfileSchema = z.object({
  name: z.string().trim().min(2, 'Business name is required'),
  contact: z.string().trim().min(2, 'Contact person is required'),
  phone: z
    .string()
    .trim()
    .refine(
      (val) => val.replace(/\D/g, '').length >= 8,
      'Enter a valid mobile number',
    ),
  city: z.string().trim().min(2, 'Operating city is required'),
  quote: z.coerce.number().min(1000, 'Quote must be at least ₹1,000'),
  services: z.array(z.string()).min(1, 'Select at least one service category'),
});

export const customCategorySchema = z.object({
  category: z
    .string()
    .trim()
    .min(2, 'Category name must be at least 2 characters')
    .max(40, 'Keep category name under 40 characters'),
});

export type VendorQuickAddInput = z.infer<typeof vendorQuickAddSchema>;
export type VendorProfileInput = z.infer<typeof vendorProfileSchema>;
export type CustomCategoryInput = z.infer<typeof customCategorySchema>;
