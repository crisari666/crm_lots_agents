import { customersMsAuthHeaders, customersMsAxios } from "../../../app/customers-ms-http"
import type {
  LeadListItem,
  LeadListPage,
  ListLeadsParams,
  StartLeadVoiceCallResponse,
} from "../types/leads.types"

const BASE_PATH = "admin/customer/leads"

const auth = () => ({ headers: customersMsAuthHeaders() })

export async function listAdminLeads(params: ListLeadsParams): Promise<LeadListPage> {
  const response = await customersMsAxios.get<LeadListPage>(BASE_PATH, {
    ...auth(),
    params: {
      page: params.page,
      limit: params.limit,
      ...(params.lifecycleStatus ? { lifecycleStatus: params.lifecycleStatus } : {}),
      ...(params.source ? { source: params.source } : {}),
      ...(params.formId?.trim() ? { formId: params.formId.trim() } : {}),
      ...(params.assignedTo?.trim() ? { assignedTo: params.assignedTo.trim() } : {}),
      ...(params.search?.trim() ? { search: params.search.trim() } : {}),
      ...(params.from ? { from: params.from } : {}),
      ...(params.to ? { to: params.to } : {}),
      ...(params.projectId?.trim() ? { projectId: params.projectId.trim() } : {}),
    },
  })
  return response.data
}

export async function convertAdminLead(
  customerId: string,
  assignToUserId?: string
): Promise<LeadListItem> {
  const response = await customersMsAxios.post<LeadListItem>(
    `${BASE_PATH}/${encodeURIComponent(customerId)}/convert`,
    assignToUserId?.trim() ? { assignToUserId: assignToUserId.trim() } : {},
    auth()
  )
  return response.data
}

export async function startAdminLeadVoiceCall(
  customerId: string
): Promise<StartLeadVoiceCallResponse> {
  const response = await customersMsAxios.post<StartLeadVoiceCallResponse>(
    `${BASE_PATH}/${encodeURIComponent(customerId)}/start-voice-call`,
    {},
    auth()
  )
  return response.data
}

/** Sets customer.assignedTo for a lead row. Empty string unassigns. */
export async function assignAdminLeadAssignee(
  customerId: string,
  assignedTo: string
): Promise<void> {
  await customersMsAxios.patch(
    `admin/customer/${encodeURIComponent(customerId)}/assignee`,
    { assignedTo },
    auth()
  )
}
