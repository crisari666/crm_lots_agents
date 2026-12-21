import { customersMsAuthHeaders, customersMsAxios } from "../../../app/customers-ms-http"
import type { ListLeadConversationsParams } from "../../lead-conversations/types/lead-conversations.types"
import type { LeadVoiceCallsQueryParams } from "../../lead-voice-calls/types/lead-voice-calls.types"
import type { ListLeadsParams } from "../../leads/types/leads.types"
import type { ListCustomersAdminParams } from "./customers-ms-admin-customer.types"
import type { CustomerMarketingResume } from "../types/customer-marketing-resume.types"

export async function getCustomerMarketingResume(
  params: Omit<ListCustomersAdminParams, "limit" | "skip">
): Promise<CustomerMarketingResume> {
  const response = await customersMsAxios.get<CustomerMarketingResume>(
    "admin/customer/marketing-resume",
    {
      params,
      headers: customersMsAuthHeaders(),
    }
  )
  return response.data
}

export async function getLeadsMarketingResume(
  params: Omit<ListLeadsParams, "page" | "limit">
): Promise<CustomerMarketingResume> {
  const response = await customersMsAxios.get<CustomerMarketingResume>(
    "admin/customer/leads/marketing-resume",
    {
      params,
      headers: customersMsAuthHeaders(),
    }
  )
  return response.data
}

export async function getLeadConversationsMarketingResume(
  params: Omit<ListLeadConversationsParams, "page" | "limit">
): Promise<CustomerMarketingResume> {
  const response = await customersMsAxios.get<CustomerMarketingResume>(
    "admin/customer/lead-conversations/sessions/marketing-resume",
    {
      params,
      headers: customersMsAuthHeaders(),
    }
  )
  return response.data
}

export async function getLeadVoiceCallsMarketingResume(
  params: Omit<LeadVoiceCallsQueryParams, "page" | "limit">
): Promise<CustomerMarketingResume> {
  const response = await customersMsAxios.get<CustomerMarketingResume>(
    "admin/customer/lead-voice-calls/calls/marketing-resume",
    {
      params,
      headers: customersMsAuthHeaders(),
    }
  )
  return response.data
}
