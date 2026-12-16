import { z } from 'zod';

const groupMemberInputSchema = z.object({
  name: z.string().optional().default(''),
  phone: z.string().optional().default(''),
  age: z.union([z.string(), z.number()]).optional().default(''),
  gender: z.enum(['M', 'F', 'Other']).default('M'),
  diet: z.enum(['Regular Veg', 'Jain', 'Non-Veg']).default('Regular Veg'),
});

export const householdSchema = z
  .object({
    guestType: z
      .enum(['INDIVIDUAL', 'FAMILY_GROUP', 'FRIEND_GROUP'])
      .default('FAMILY_GROUP'),
    groupName: z.string().trim().optional().default(''),
    captain: z.string().trim().optional().default(''),
    guestName: z.string().trim().optional().default(''),
    phone: z
      .string()
      .trim()
      .refine((val) => val.length === 0 || val.length >= 6, {
        message: 'Enter a valid phone number or leave blank',
      })
      .optional()
      .default(''),
    paxCount: z.coerce.number().optional().default(1),
    age: z.coerce.number().optional().default(30),
    gender: z.enum(['M', 'F', 'Other']).default('M'),
    diet: z.enum(['Regular Veg', 'Jain', 'Non-Veg']).default('Regular Veg'),
    members: z.array(groupMemberInputSchema).optional().default([]),
    invitationType: z.enum(['Family', 'Friend', 'Other']).default('Family'),
    invitationNote: z
      .string()
      .trim()
      .max(40, 'Keep tag under 40 characters')
      .optional()
      .default(''),
  })
  .superRefine((data, ctx) => {
    if (data.guestType === 'INDIVIDUAL') {
      if (!data.guestName || data.guestName.trim().length < 2) {
        ctx.addIssue({
          code: 'custom',
          path: ['guestName'],
          message: 'Guest full name is required',
        });
      }
      if (
        !Number.isInteger(data.paxCount) ||
        data.paxCount < 1 ||
        data.paxCount > 50
      ) {
        ctx.addIssue({
          code: 'custom',
          path: ['paxCount'],
          message: 'Select Pax between 1 and 50',
        });
      }
      if (!Number.isInteger(data.age) || data.age < 0 || data.age > 120) {
        ctx.addIssue({
          code: 'custom',
          path: ['age'],
          message: 'Age must be a whole number (0–120)',
        });
      }
    } else {
      const isFriendGroup = data.guestType === 'FRIEND_GROUP';
      if (!data.groupName || data.groupName.trim().length < 2) {
        ctx.addIssue({
          code: 'custom',
          path: ['groupName'],
          message: isFriendGroup
            ? 'Friend group name is required'
            : 'Family / group name is required',
        });
      }
      if (!data.captain || data.captain.trim().length < 2) {
        ctx.addIssue({
          code: 'custom',
          path: ['captain'],
          message: 'Group captain / lead name is required',
        });
      }
      if (!data.members || data.members.length === 0) {
        ctx.addIssue({
          code: 'custom',
          path: ['members'],
          message: 'Add at least 1 member to the group',
        });
      } else {
        data.members.forEach((m, idx) => {
          const cleanName = String(m.name || '').trim();
          const cleanPhone = String(m.phone || '').trim();
          const ageStr = String(m.age ?? '').trim();
          const parsedAge = Number(ageStr);

          if (cleanName.length < 2) {
            ctx.addIssue({
              code: 'custom',
              path: ['members', idx, 'name'],
              message: `Member #${idx + 1} full name is required`,
            });
          }

          if (isFriendGroup) {
            if (cleanPhone.length < 6) {
              ctx.addIssue({
                code: 'custom',
                path: ['members', idx, 'phone'],
                message: `Phone number is mandatory for Friend #${idx + 1}`,
              });
            }
          } else if (cleanPhone.length > 0 && cleanPhone.length < 6) {
            ctx.addIssue({
              code: 'custom',
              path: ['members', idx, 'phone'],
              message: 'Enter a valid phone number or leave blank',
            });
          }

          if (
            ageStr.length === 0 ||
            !Number.isInteger(parsedAge) ||
            parsedAge < 0 ||
            parsedAge > 120
          ) {
            ctx.addIssue({
              code: 'custom',
              path: ['members', idx, 'age'],
              message: `Member #${idx + 1} valid age (0–120) is required`,
            });
          }
        });
      }
    }

    if (
      data.invitationType === 'Other' &&
      (!data.invitationNote || data.invitationNote.trim().length < 2)
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['invitationNote'],
        message: 'Specify category (e.g. Social or Neighbor)',
      });
    }
  });

export const guestMemberSchema = z.object({
  name: z.string().trim().min(2, 'Guest name must be at least 2 characters'),
  phone: z
    .string()
    .trim()
    .refine((val) => val.length === 0 || val.length >= 6, {
      message: 'Enter a valid phone number or leave blank',
    }),
  age: z.coerce
    .number()
    .int('Age must be a whole number')
    .min(0, 'Age must be 0 or above')
    .max(120, 'Enter a valid age (0–120)'),
  gender: z.enum(['M', 'F', 'Other']),
  diet: z.enum(['Regular Veg', 'Jain', 'Non-Veg']),
  idVerified: z.boolean().default(false),
});

export type HouseholdInput = z.infer<typeof householdSchema>;
export type GuestMemberInput = z.infer<typeof guestMemberSchema>;
