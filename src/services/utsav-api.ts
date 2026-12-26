import type { UtsavApiService } from "@/services/api-types";
import { httpUtsavApi } from "@/services/http-utsav-api";

export {
  API_BASE_URL,
  ApiError,
  apiClient,
  clearAuthToken,
  getApiErrorMessage,
  getAuthToken,
  setAuthToken,
} from "@/services/api-client";
export type {
  AddSubEventResponse,
  AuthSessionResponse,
  CreateEventsResponse,
  DeleteEventResponse,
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
export { ENDPOINTS } from '@/services/endpoints';
export { handleError, type HandleErrorOptions } from '@/utils/error-handler';

export const utsavApi: UtsavApiService = httpUtsavApi;
