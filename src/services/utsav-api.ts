import type { UtsavApiService } from '@/services/api-types';
import { httpUtsavApi } from '@/services/http-utsav-api';

export {
  API_BASE_URL,
  ApiError,
  apiClient,
  clearAuthToken,
  getApiErrorMessage,
  getAuthToken,
  setAuthToken,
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

export const utsavApi: UtsavApiService = httpUtsavApi;
