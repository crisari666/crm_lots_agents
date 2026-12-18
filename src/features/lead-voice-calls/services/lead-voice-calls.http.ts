import { customersMsAuthHeaders, customersMsAxios } from "../../../app/customers-ms-http"
import type {
  LeadVoiceCallDetail,
  LeadVoiceCallGroupsPage,
  LeadVoiceCallTranscript,
  LeadVoiceCallsPage,
  LeadVoiceCallsQueryParams,
  LeadVoiceCallsSummary,
  LeadVoiceSessionDrawer,
} from "../types/lead-voice-calls.types"

const BASE_PATH = "admin/customer/lead-voice-calls/calls"

const auth = () => ({ headers: customersMsAuthHeaders() })
const callPath = (callId: string): string => `${BASE_PATH}/${encodeURIComponent(callId)}`

function buildParams(params: LeadVoiceCallsQueryParams): Record<string, string | number> {
  return {
    from: params.from,
    to: params.to,
    ...(params.status ? { status: params.status } : {}),
    ...(params.trigger ? { trigger: params.trigger } : {}),
    ...(params.interest ? { interest: params.interest } : {}),
    ...(params.connection ? { connection: params.connection } : {}),
    ...(params.projectId?.trim() ? { projectId: params.projectId.trim() } : {}),
    ...(params.search?.trim() ? { search: params.search.trim() } : {}),
    ...(params.page !== undefined ? { page: params.page } : {}),
    ...(params.limit !== undefined ? { limit: params.limit } : {}),
  }
}

export async function listLeadVoiceCalls(params: LeadVoiceCallsQueryParams): Promise<LeadVoiceCallsPage> {
  const response = await customersMsAxios.get<LeadVoiceCallsPage>(BASE_PATH, {
    ...auth(),
    params: buildParams(params),
  })
  return response.data
}

export async function listLeadVoiceCallsGroupedByLead(
  params: LeadVoiceCallsQueryParams
): Promise<LeadVoiceCallGroupsPage> {
  const response = await customersMsAxios.get<LeadVoiceCallGroupsPage>(BASE_PATH, {
    ...auth(),
    params: { ...buildParams(params), groupBy: "lead" },
  })
  return response.data
}

export async function getLeadVoiceCallsSummary(
  params: LeadVoiceCallsQueryParams
): Promise<LeadVoiceCallsSummary> {
  const response = await customersMsAxios.get<LeadVoiceCallsSummary>(`${BASE_PATH}/summary`, {
    ...auth(),
    params: buildParams({ ...params, status: undefined, page: undefined, limit: undefined }),
  })
  return response.data
}

export async function getLeadVoiceCallDetail(callId: string): Promise<LeadVoiceCallDetail> {
  const response = await customersMsAxios.get<LeadVoiceCallDetail>(callPath(callId), auth())
  return response.data
}

/** Runs (or re-runs) the DeepSeek analysis of a call; returns the refreshed detail. */
export async function analyzeLeadVoiceCall(callId: string): Promise<LeadVoiceCallDetail> {
  const response = await customersMsAxios.post<LeadVoiceCallDetail>(`${callPath(callId)}/analyze`, {}, auth())
  return response.data
}

export async function getLeadVoiceCallTranscript(callId: string): Promise<LeadVoiceCallTranscript> {
  const response = await customersMsAxios.get<LeadVoiceCallTranscript>(`${callPath(callId)}/transcript`, auth())
  return response.data
}

export async function getLeadVoiceSessionDrawer(sessionId: string): Promise<LeadVoiceSessionDrawer> {
  const response = await customersMsAxios.get<LeadVoiceSessionDrawer>(
    `${BASE_PATH}/by-session/${encodeURIComponent(sessionId)}`,
    auth(),
  )
  return response.data
}
