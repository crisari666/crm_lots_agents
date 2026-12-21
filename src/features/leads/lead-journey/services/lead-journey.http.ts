import { customersMsAuthHeaders, customersMsAxios } from "../../../../app/customers-ms-http"
import type { LeadJourneyResult } from "../types/lead-journey.types"

export async function getLeadJourney(customerId: string): Promise<LeadJourneyResult> {
  const response = await customersMsAxios.get<LeadJourneyResult>(
    `admin/customer/lead-journey/${customerId}`,
    { headers: customersMsAuthHeaders() }
  )
  return response.data
}
