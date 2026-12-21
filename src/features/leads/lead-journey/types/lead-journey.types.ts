export type LeadJourneyPhase =
  | "arrived"
  | "contacted"
  | "qualifying"
  | "booked"
  | "assigned"
  | "attended"
  | "converted"
  | "closed"

export type LeadJourneyEventKind =
  | "arrived"
  | "customer_created"
  | "welcome_sent"
  | "welcome_failed"
  | "bbq_notified"
  | "session_started"
  | "first_reply"
  | "last_reply"
  | "score"
  | "reminder_sent"
  | "opted_out"
  | "voice_attempt"
  | "call_booked"
  | "call_cancelled"
  | "call_done"
  | "assigned"
  | "reassigned"
  | "unassigned"
  | "attended"
  | "converted"
  | "disqualified"
  | "abandoned"

export type LeadJourneyPendingKind =
  | "awaiting_reply"
  | "awaiting_booking"
  | "awaiting_assignment"
  | "awaiting_attention"
  | "awaiting_conversion"

export type LeadJourneyMetaValue = string | number | boolean

export type LeadJourneyEvent = {
  id: string
  at?: string
  hasPreciseTime: boolean
  kind: LeadJourneyEventKind
  phase: LeadJourneyPhase
  title: string
  detail?: string
  actorName?: string
  meta?: Record<string, LeadJourneyMetaValue>
}

export type LeadJourneyPending = {
  kind: LeadJourneyPendingKind
  phase: LeadJourneyPhase
  title: string
}

export type LeadJourneyCustomer = {
  id: string
  name?: string
  lastName?: string
  phone: string
  lifecycleStatus: "lead" | "customer"
  leadSources: string[]
  assignedTo?: string
  assignedName?: string
}

export type LeadJourneySnapshot = {
  flowVersion?: string
  flowStrategy?: string
  score?: number
  temperature?: string
  sessionStatus?: string
  sessionId?: string
  scheduledAt?: string
  attendedAt?: string
}

export type LeadJourneyFormAnswer = {
  label: string
  value: string
}

export type LeadJourneyOrigin = {
  campaignName?: string
  adName?: string
  formName?: string
  formId?: string
  platform?: string
  leadSources: string[]
}

export type LeadJourneySale = {
  converted: boolean
  convertedAt?: string
  lotReserved: boolean
  reservationStatus?: "pending" | "completed"
  lotNumber?: string
  projectName?: string
}

export type LeadJourneyContacts = {
  total: number
  aiWhatsappOutbound: number
  aiVoiceAttempts: number
  humanWhatsapp: number
  humanCalls: number
  marketingTemplates: number
  lastContactAt?: string
}

export type LeadJourneyAdvisorCall = {
  scheduled: boolean
  status?: "pending" | "done" | "cancelled"
  scheduledAt?: string
  bookedAt?: string
  advisorName?: string
  source?: "lead_conversation" | "manual"
}

export type LeadJourneyBrief = {
  arrivedAt: string
  customerCreatedAt?: string
  origin: LeadJourneyOrigin
  formAnswers: LeadJourneyFormAnswer[]
  sale: LeadJourneySale
  contacts: LeadJourneyContacts
  advisorCall: LeadJourneyAdvisorCall
}

export type LeadJourneyResult = {
  customer: LeadJourneyCustomer
  arrivedAt: string
  elapsedMs: number
  currentPhase: LeadJourneyPhase
  snapshot: LeadJourneySnapshot
  brief: LeadJourneyBrief
  events: LeadJourneyEvent[]
  pending: LeadJourneyPending[]
}

export type LeadJourneyOpenTarget = {
  customerId: string
  sessionId?: string
}
