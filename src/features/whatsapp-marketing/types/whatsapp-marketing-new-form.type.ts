import type { FilterFormState } from "../../customer-v2/types/filter-form.types"
import type { CustomerStepV2 } from "../../steps-v2/services/customer-steps-v2.service"
import type {
  WhatsappMarketingAudienceMode,
  WhatsappMarketingCampaignType,
  WhatsappMarketingTemplateHeaderMediaType,
} from "../services/customers-ms-whatsapp-marketing.types"
import type { WhatsappMarketingCampaignFieldErrors } from "../utils/validate-whatsapp-marketing-campaign"

export type WhatsappMarketingNewFormSnapshot = {
  readonly name: string
  readonly templateName: string
  readonly templateLanguage: string
  readonly templateParamsText: string
  readonly templateHeaderMediaId: string
  readonly templateHeaderMediaType: WhatsappMarketingTemplateHeaderMediaType
  readonly batchSize: number
  readonly batchDelayMs: number
  readonly campaignType: WhatsappMarketingCampaignType
  readonly audienceMode: WhatsappMarketingAudienceMode
  readonly applied: FilterFormState
  readonly selectedStepIds: readonly string[]
  readonly steps: readonly CustomerStepV2[]
  readonly manualCustomerIds: readonly string[]
  readonly preserveStepIds: readonly string[]
  readonly advanceStepId: string
}

export type WhatsappMarketingNewFieldErrorKey = keyof WhatsappMarketingCampaignFieldErrors

export type WhatsappMarketingNewClearFieldError = (
  key: WhatsappMarketingNewFieldErrorKey,
) => void
