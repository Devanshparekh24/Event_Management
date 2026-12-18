import { USE_MOCK_API } from '@/services/api-client';
import type { UtsavApiService } from '@/services/api-types';
import { httpUtsavApi } from '@/services/http-utsav-api';
import { mockUtsavApi } from '@/services/mock-utsav-api';

export {
  API_BASE_URL,
  ApiError,
  apiClient,
  clearAuthToken,
  getApiErrorMessage,
  getAuthToken,
  setAuthToken,
  USE_MOCK_API,
} from '@/services/api-client';
export type {
  AddSubEventResponse,
  AddVendorResponse,
  AuthSessionResponse,
  CreateEventsResponse,
  DeleteEventResponse,
  DeleteHouseholdResponse,
  DeleteSubEventResponse,
  HouseholdDraftPayload,
  HouseholdMemberDraft,
  LoginPasswordPayload,
  PickupTripDraft,
  RegisterResponse,
  SendOtpPayload,
  SendOtpResponse,
  SubEventDraft,
  UpdateSubEventResponse,
  UtsavApiService,
  VerifyOtpPayload,
} from '@/services/api-types';
export { handleError, type HandleErrorOptions } from '@/utils/error-handler';
export { ENDPOINTS } from '@/services/endpoints';

// Automatically uses mock data until EXPO_PUBLIC_API_URL is configured.
export const utsavApi: UtsavApiService = USE_MOCK_API
  ? mockUtsavApi
  : httpUtsavApi;
