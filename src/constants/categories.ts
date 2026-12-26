import type { InvitationType, MealOption } from '@/types/models';

export const DEFAULT_SERVICE_CATEGORIES: string[] = [
  'Caterer',
  'Venue',
  'Decorator',
  'Light Agency',
  'Sound Agency',
  'Event Organizer',
  'Logistics & Car Rental',
  'Anchor',
  'Performer',
];

export const MEAL_OPTIONS: MealOption[] = [
  'Breakfast',
  'Lunch',
  'Hi-Tea',
  'Dinner',
  'Late-Night Snacks',
];

export const INVITATION_TYPES: InvitationType[] = ['Family', 'Friend', 'Other'];

export const INVITATION_OTHER_PRESETS: string[] = [
  'Social',
  'Neighbor',
  'Colleague',
];

export const VENDOR_PORTAL_TABS: {
  id: string;
  label: string;
  route: string;
}[] = [
  { id: 'COORDINATOR', label: 'Chief Coord', route: '/event/vendor' },
  { id: 'TRANSPORT', label: 'Transport', route: '/event/vendor-transport' },
  { id: 'HOTEL', label: 'Hotel', route: '/event/vendor-hotel' },
  { id: 'CATERER', label: 'Caterer', route: '/event/vendor-caterer' },
  { id: 'PRODUCTION', label: 'Decor/AV', route: '/event/vendor-production' },
  { id: 'PROFILE', label: 'Profile/Reg', route: '/event/settings' },
];
