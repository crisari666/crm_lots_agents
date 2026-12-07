import { customersMsAxios } from "../../../app/customers-ms-http"

export type MetaCapiStepEvent = "Lead" | "Contact" | "Schedule" | "Purchase"

export type CustomerStepV2 = {
  id: string
  name: string
  description?: string
  /** Shared group/category label for related steps. */
  group?: string
  order: number
  color?: string
  isActive: boolean
  isPotentialBuyer: boolean
  ventorMineVisibilityDays?: number
  metaCapiEvent?: MetaCapiStepEvent
  createdAt: string
  updatedAt: string
}

export type CreateCustomerStepV2Body = {
  name: string
  description?: string
  /** Group label, or `null` to clear on update. */
  group?: string | null
  order?: number
  color?: string
  isActive?: boolean
  isPotentialBuyer?: boolean
  /** Positive days, or `null` to clear (API falls back to 30). */
  ventorMineVisibilityDays?: number | null
  /** Meta CAPI event mapping, or `null` to clear. */
  metaCapiEvent?: MetaCapiStepEvent | null
}

export type UpdateCustomerStepV2Body = Partial<CreateCustomerStepV2Body>

export async function listCustomerStepsV2(): Promise<CustomerStepV2[]> {
  const response = await customersMsAxios.get<CustomerStepV2[]>("customer-steps")
  return response.data
}

export async function createCustomerStepV2(
  body: CreateCustomerStepV2Body
): Promise<CustomerStepV2> {
  const response = await customersMsAxios.post<CustomerStepV2>("customer-steps", body)
  return response.data
}

export async function updateCustomerStepV2(
  stepId: string,
  body: UpdateCustomerStepV2Body
): Promise<CustomerStepV2> {
  const response = await customersMsAxios.patch<CustomerStepV2>(
    `customer-steps/${encodeURIComponent(stepId)}`,
    body
  )
  return response.data
}
