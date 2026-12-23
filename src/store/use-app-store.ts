import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { clearAuthToken, setAuthToken } from "@/services/api-client";
import type {
  LoginFormState,
  RegFlowState,
  RoleKind,
  ScreenAccessRights,
  ToastState,
  ToastType,
  UserSession,
} from "@/types/models";
import { appStorage } from "@/utils/storage";

let toastTimer: ReturnType<typeof setTimeout> | null = null;

const DEFAULT_USER_SESSION: UserSession = {
  name: "",
  phone: "",
  city: "",
  verified: false,
};

export interface AppStoreState {
  eventTemplateKey: string;
  selectedEventId: string | null;
  activeEventRole: RoleKind | null;
  activeEventRoleId: number | null;
  activeEventRights: Record<string, ScreenAccessRights>;
  chiefCoordinatorVendorId: string;
  selectedHouseholdId: string;
  selectedVendorId: string;
  roomsPublished: boolean;

  catererDate: string;
  catererMeal: string;
  catererBuffer10: boolean;

  serviceCategories: string[];
  token: string | null;
  isAuthenticated: boolean;
  hasHydrated: boolean;
  userId: string | null;
  mobile: string | null;
  currentUser: UserSession;
  loginForm: LoginFormState;
  regFlow: RegFlowState;
  toast: ToastState;

  setEventTemplateKey: (eventTemplateKey: string) => void;
  setActiveEventContext: (payload: {
    eventTemplateKey?: string;
    eventId?: string | number | null;
    role?: RoleKind | null;
    roleId?: number | null;
    rights?: Record<string, ScreenAccessRights>;
  }) => void;
  setChiefCoordinatorVendorId: (chiefCoordinatorVendorId: string) => void;
  setSelectedHouseholdId: (selectedHouseholdId: string) => void;
  setSelectedVendorId: (selectedVendorId: string) => void;
  toggleRoomsPublished: () => void;
  setCatererDate: (catererDate: string) => void;
  setCatererMeal: (catererMeal: string) => void;
  toggleCatererBuffer10: () => void;
  addServiceCategory: (category: string) => void;
  setCurrentUser: (currentUser: UserSession) => void;
  setSession: (payload: { token?: string | null; user: UserSession }) => void;
  setHasHydrated: (hasHydrated: boolean) => void;
  logout: () => void;
  updateLoginForm: (patch: Partial<LoginFormState>) => void;
  updateRegFlow: (
    patch: Partial<RegFlowState> | ((prev: RegFlowState) => RegFlowState),
  ) => void;
  setEnteredOtpDigit: (index: number, digit: string) => void;
  showToast: (message: string, type?: ToastType) => void;
  hideToast: () => void;
}

export const useAppStore = create<AppStoreState>()(
  persist(
    (set) => ({
      eventTemplateKey: "",
      selectedEventId: null,
      activeEventRole: null,
      activeEventRoleId: null,
      activeEventRights: {},
      chiefCoordinatorVendorId: "",
      selectedHouseholdId: "",
      selectedVendorId: "",
      roomsPublished: false,

      catererDate: "",
      catererMeal: "",
      catererBuffer10: false,

      serviceCategories: [],

      token: null,
      isAuthenticated: false,
      hasHydrated: false,
      userId: null,
      mobile: null,
      currentUser: DEFAULT_USER_SESSION,

      loginForm: {
        mobile: "",
        password: "",
      },

      regFlow: {
        step: "DETAILS",
        purpose: "REGISTER",
        fullName: "",
        countryCode: "",
        mobile: "",
        email: "",
        city: "",
        dob: "",
        primaryIntent: "HOST_AND_GUEST",
        generatedOtp: "",
        enteredOtp: ["", "", "", "", "", ""],
      },

      toast: { visible: false, message: "", type: "success" },

      setEventTemplateKey: (eventTemplateKey) => set({ eventTemplateKey }),
      setActiveEventContext: ({
        eventTemplateKey,
        eventId,
        role = null,
        roleId = null,
        rights = {},
      }) =>
        set((state) => ({
          eventTemplateKey:
            eventTemplateKey !== undefined
              ? eventTemplateKey
              : state.eventTemplateKey,
          selectedEventId:
            eventId !== undefined && eventId !== null
              ? String(eventId)
              : null,
          activeEventRole: role,
          activeEventRoleId: roleId,
          activeEventRights: rights,
        })),
      setChiefCoordinatorVendorId: (chiefCoordinatorVendorId) =>
        set({ chiefCoordinatorVendorId }),
      setSelectedHouseholdId: (selectedHouseholdId) =>
        set({ selectedHouseholdId }),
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

      setCurrentUser: (currentUser) =>
        set({
          currentUser,
          userId:
            currentUser.userId !== undefined && currentUser.userId !== null
              ? String(currentUser.userId)
              : null,
          mobile: currentUser.mobile || currentUser.phone || null,
        }),

      setSession: ({ token = null, user }) => {
        setAuthToken(token || null);
        set({
          token: token || null,
          isAuthenticated: true,
          userId:
            user.userId !== undefined && user.userId !== null
              ? String(user.userId)
              : null,
          mobile: user.mobile ,
          currentUser: user,
        });
      },

      setHasHydrated: (hasHydrated) => set({ hasHydrated }),

      logout: () => {
        clearAuthToken();
        set({
          token: null,
          isAuthenticated: false,
          userId: null,
          mobile: null,
          currentUser: DEFAULT_USER_SESSION,
          eventTemplateKey: "",
          selectedEventId: null,
          activeEventRole: null,
          activeEventRoleId: null,
          activeEventRights: {},
          loginForm: { mobile: "", password: "" },
        });
      },

      updateLoginForm: (patch) =>
        set((state) => ({
          loginForm: { ...state.loginForm, ...patch },
        })),

      updateRegFlow: (patch) =>
        set((state) => ({
          regFlow:
            typeof patch === "function"
              ? patch(state.regFlow)
              : { ...state.regFlow, ...patch },
        })),

      setEnteredOtpDigit: (index, digit) =>
        set((state) => {
          const nextOtp = [...state.regFlow.enteredOtp];
          nextOtp[index] = digit;
          return { regFlow: { ...state.regFlow, enteredOtp: nextOtp } };
        }),

      showToast: (message, type = "success") => {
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
    }),
    {
      name: "utsavops-app-store",
      storage: createJSONStorage(() => appStorage),
      partialize: (state) => ({
        token: state.token,
        isAuthenticated: state.isAuthenticated,
        userId: state.userId,
        mobile: state.mobile,
        currentUser: state.currentUser,
        eventTemplateKey: state.eventTemplateKey,
        selectedEventId: state.selectedEventId,
        activeEventRole: state.activeEventRole,
        activeEventRoleId: state.activeEventRoleId,
        roomsPublished: state.roomsPublished,
        catererBuffer10: state.catererBuffer10,
      }),
      onRehydrateStorage: () => (state) => {
        const savedToken =
          state?.token && !state.token.startsWith("mock-jwt-")
            ? state.token
            : null;
        if (state?.token && !savedToken) {
          state.logout();
        } else {
          setAuthToken(savedToken);
        }
        state?.setHasHydrated(true);
      },
    },
  ),
);
