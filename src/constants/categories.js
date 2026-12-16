export const DEFAULT_SERVICE_CATEGORIES = [
  "Caterer",
  "Venue",
  "Decorator",
  "Light Agency",
  "Sound Agency",
  "Event Organizer",
  "Logistics & Car Rental",
  "Anchor",
  "Performer",
];

export const MEAL_OPTIONS = [
  "Breakfast",
  "Lunch",
  "Hi-Tea",
  "Dinner",
  "Late-Night Snacks",
];

export const EVENT_TEMPLATE_OPTIONS = [
  { key: "WEDDING", shortLabel: "Wedding" },
  { key: "ANNIVERSARY", shortLabel: "Anniversary" },
  { key: "BIRTHDAY", shortLabel: "Birthday" },
  { key: "HOUSEWARMING", shortLabel: "Housewarm" },
];

export const INVITATION_TYPES = ["Family", "Friend", "Other"];

export const INVITATION_OTHER_PRESETS = ["Social", "Neighbor", "Colleague"];

export const VENDOR_PORTAL_TABS = [
  { id: "COORDINATOR", label: "Chief Coord", route: "/(vendor)" },
  { id: "TRANSPORT", label: "Transport", route: "/vendor/transport" },
  { id: "HOTEL", label: "Hotel", route: "/vendor/hotel" },
  { id: "CATERER", label: "Caterer", route: "/vendor/caterer" },
  { id: "PRODUCTION", label: "Decor/AV", route: "/vendor/production" },
  { id: "PROFILE", label: "Profile/Reg", route: "/(vendor)/settings" },
];
