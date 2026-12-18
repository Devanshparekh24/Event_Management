import { create } from 'zustand';

import { DEFAULT_SERVICE_CATEGORIES } from '@/constants/categories';
import type { RegFlowState, ToastState, ToastType, UserSession } from '@/types/models';

let toastTimer: ReturnType<typeof setTimeout> | null = null;

export interface AppStoreState {
  eventTemplateKey: string;
  chiefCoordinatorVendorId: string;
  selectedHouseholdId: string;
  selectedVendorId: string;
  roomsPublished: boolean;

  catererDate: string;
  catererMeal: string;
  catererBuffer10: boolean;

  serviceCategories: string[];
  currentUser: UserSession;
  regFlow: RegFlowState;
  toast: ToastState;

  setEventTemplateKey: (eventTemplateKey: string) => void;
  setChiefCoordinatorVendorId: (chiefCoordinatorVendorId: string) => void;
  setSelectedHouseholdId: (selectedHouseholdId: string) => void;
  setSelectedVendorId: (selectedVendorId: string) => void;
  toggleRoomsPublished: () => void;
  setCatererDate: (catererDate: string) => void;
  setCatererMeal: (catererMeal: string) => void;
  toggleCatererBuffer10: () => void;
  addServiceCategory: (category: string) => void;
  setCurrentUser: (currentUser: UserSession) => void;
  updateRegFlow: (
    patch:
      | Partial<RegFlowState>
      | ((prev: RegFlowState) => RegFlowState),
  ) => void;
  setEnteredOtpDigit: (index: number, digit: string) => void;
  showToast: (message: string, type?: ToastType) => void;
  hideToast: () => void;
}

export const useAppStore = create<AppStoreState>((set) => ({
  eventTemplateKey: 'WEDDING',
  chiefCoordinatorVendorId: 'v6',
  selectedHouseholdId: 'hh-1',
  selectedVendorId: 'v3',
  roomsPublished: false,

  catererDate: '26 Jan',
  catererMeal: 'Dinner',
  catererBuffer10: true,

  serviceCategories: DEFAULT_SERVICE_CATEGORIES,

  currentUser: {
    name: 'Vikramaditya & Ananya (Host)',
    phone: '+91 98200 11009',
    city: 'Mumbai / Bikaner',
    verified: true,
  },

  regFlow: {
    step: 'DETAILS',
    purpose: 'REGISTER',
    fullName: 'Rohan Singhania',
    countryCode: '+91',
    mobile: '98251 64022',
    email: 'rohan.singhania@example.com',
    city: 'Surat, Gujarat',
    primaryIntent: 'HOST_AND_GUEST',
    generatedOtp: '482910',
    enteredOtp: ['4', '8', '2', '9', '1', '0'],
  },

  toast: { visible: false, message: '', type: 'success' },

  setEventTemplateKey: (eventTemplateKey) => set({ eventTemplateKey }),
  setChiefCoordinatorVendorId: (chiefCoordinatorVendorId) =>
    set({ chiefCoordinatorVendorId }),
  setSelectedHouseholdId: (selectedHouseholdId) => set({ selectedHouseholdId }),
  setSelectedVendorId: (selectedVendorId) => set({ selectedVendorId }),

  toggleRoomsPublished: () =>
    set((state) => ({ roomsPublished: !state.roomsPublished })),

  setCatererDate: (catererDate) => set({ catererDate }),
  setCatererMeal: (catererMeal) => set({ catererMeal }),
  toggleCatererBuffer10: () =>
    set((state) => ({ catererBuffer10: !state.catererBuffer10 })),

  addServiceCategory: (category) =>
    set((state) => ({
      serviceCategories: state.serviceCategories.includes(category)
        ? state.serviceCategories
        : [...state.serviceCategories, category],
    })),

  setCurrentUser: (currentUser) => set({ currentUser }),

  updateRegFlow: (patch) =>
    set((state) => ({
      regFlow:
        typeof patch === 'function'
          ? patch(state.regFlow)
          : { ...state.regFlow, ...patch },
    })),

  setEnteredOtpDigit: (index, digit) =>
    set((state) => {
      const nextOtp = [...state.regFlow.enteredOtp];
      nextOtp[index] = digit;
      return { regFlow: { ...state.regFlow, enteredOtp: nextOtp } };
    }),

  showToast: (message, type = 'success') => {
    if (toastTimer) clearTimeout(toastTimer);
    set({ toast: { visible: true, message, type } });
    toastTimer = setTimeout(() => {
      set((state) => ({ toast: { ...state.toast, visible: false } }));
    }, 2800);
  },

  hideToast: () => {
    if (toastTimer) clearTimeout(toastTimer);
    set((state) => ({ toast: { ...state.toast, visible: false } }));
  },
}));
