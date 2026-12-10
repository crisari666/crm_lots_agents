export type LeadLifecycleStatus = "lead" | "customer"

export type LeadSource =
  | "meta_form"
  | "whatsapp_lead_conversation"
  | "whatsapp_inbound"
  | "manual"
  | "webinar"

export type LeadSessionSummary = {
  sessionId: string
  status: string
  score?: number
  priority?: number
  step?: string
  maxScore?: number
  flowVersion?: "v1" | "v2" | "voice"
  voiceCallStatus?: string
  temperature?: "hot" | "warm" | "cold"
}

export type LeadScheduledCall = {
  eventId: string
  scheduledAt: string
  status: string
  ventorName?: string
  note?: string
}

export type LeadListItem = {
  id: string
  name: string
  lastName: string
  phone: string
  whatsappUsername?: string
  lifecycleStatus: LeadLifecycleStatus
  leadSources: LeadSource[]
  isPromoted: boolean
  assignedTo?: string
  metaLeadgenId?: string
  metaFormId?: string
  metaFormName?: string
  createdAt: string
  leadSession?: LeadSessionSummary
  scheduledCall?: LeadScheduledCall
  /** Project ids of interest (titles resolved from RAG catalog). */
  interestedProjects?: { projectId: string }[]
}

export type LeadFormOption = {
  readonly id: string
  readonly formId: string
  readonly formName: string
}

export type LeadListPage = {
  items: LeadListItem[]
  total: number
  page: number
  limit: number
}

export type StartLeadVoiceCallResponse = {
  queued: true
  sessionId: string
  createdSession: boolean
}

export type ListLeadsParams = {
  page: number
  limit: number
  lifecycleStatus?: LeadLifecycleStatus | ""
  source?: LeadSource | ""
  formId?: string
  assignedTo?: string
  search?: string
  from?: string
  to?: string
  projectId?: string
}
