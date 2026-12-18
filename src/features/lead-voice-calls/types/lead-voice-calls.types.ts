import type { LeadVoiceCallStatus } from "../../lead-conversations/types/lead-conversations.types"

export type { LeadVoiceCallStatus }

export type LeadVoiceCallTrigger = "auto" | "manual" | "retry"

export type LeadVoiceCallsView = "calls" | "leads"

export type LeadVoiceCallEvent = {
  status: LeadVoiceCallStatus
  at: string
}

export type LeadVoiceConnectionQuality = "good" | "poor" | "none"

export type LeadVoiceInterestLevel = "none" | "low" | "medium" | "high"

export type LeadVoiceLeadChoice = "schedule" | "info" | "none"

export type LeadVoiceFlowStepKey = "choice" | "motivation" | "payment" | "period" | "preferredTime" | "booked"

export type LeadVoiceFlowStepResult = {
  key: LeadVoiceFlowStepKey
  applicable: boolean
  asked: boolean
  answered: boolean
}

/** Signals read from the transcript by DeepSeek plus the KPIs computed from them in the backend. */
export type LeadVoiceCallAnalysis = {
  connection: LeadVoiceConnectionQuality
  connectionReason: string
  projectQuestions: string[]
  projectQuestionCount: number
  hasProjectInterest: boolean
  leadChoice: LeadVoiceLeadChoice
  steps: LeadVoiceFlowStepResult[]
  applicableSteps: number
  completedSteps: number
  flowScore: number
  interestScore: number
  interestLevel: LeadVoiceInterestLevel
  declined: boolean
  hostile: boolean
  whatsappRequested?: boolean
  analyzedAt: string
  model: string
}

export type LeadVoiceFailureReason = "no_capacity" | "dial_error" | "no_answer" | "poor_connection"

/** customers-ms `GET admin/customer/lead-voice-calls/calls` row (one attempt). */
export type LeadVoiceCallItem = {
  callId: string
  sessionId: string
  customerId: string
  customerName: string
  phone: string
  projectTitle?: string
  attempt: number
  trigger: LeadVoiceCallTrigger
  status: LeadVoiceCallStatus
  fromNumber?: string
  callSid?: string
  startedAt: string
  endedAt?: string
  durationSeconds?: number
  scheduledAt?: string
  advisorName?: string
  failureReason?: LeadVoiceFailureReason
  hasTranscript: boolean
  /** True when the session has any non-voice WhatsApp message. */
  hasWhatsappConversation: boolean
  analysis?: LeadVoiceCallAnalysis
  analysisError?: string
  events: LeadVoiceCallEvent[]
}

export type LeadVoiceDrawerChannel = "whatsapp" | "voip"

export type LeadVoiceCallAttempt = {
  callId: string
  attempt: number
  status: LeadVoiceCallStatus
  trigger: LeadVoiceCallTrigger
  startedAt: string
  durationSeconds?: number
  hasTranscript: boolean
  connection?: LeadVoiceConnectionQuality
  interestLevel?: LeadVoiceInterestLevel
  flowScore?: number
}

/** One lead with the attempts made inside the filtered range (oldest first). */
export type LeadVoiceCallLeadGroup = {
  sessionId: string
  customerId: string
  customerName: string
  phone: string
  projectTitle?: string
  attemptCount: number
  latestStatus: LeadVoiceCallStatus
  isBooked: boolean
  firstCallAt: string
  lastCallAt: string
  totalDurationSeconds: number
  interestScore?: number
  interestLevel?: LeadVoiceInterestLevel
  flowScore?: number
  projectQuestionCount: number
  /** True when the session has any non-voice WhatsApp message. */
  hasWhatsappConversation: boolean
  attempts: LeadVoiceCallAttempt[]
}

export type LeadVoiceCallsPage = {
  items: LeadVoiceCallItem[]
  total: number
  page: number
  limit: number
}

export type LeadVoiceCallGroupsPage = {
  items: LeadVoiceCallLeadGroup[]
  total: number
  page: number
  limit: number
}

export type LeadVoiceCallsSummary = {
  totalCalls: number
  uniqueLeads: number
  avgDurationSeconds: number
  byStatus: Array<{ key: LeadVoiceCallStatus; count: number }>
  analyzedCalls: number
  avgFlowScore: number
  avgInterestScore: number
  callsWithProjectQuestions: number
  poorConnectionCalls: number
  byInterest: Array<{ key: LeadVoiceInterestLevel; count: number }>
}

export type LeadVoiceCallDetail = {
  call: LeadVoiceCallItem
  attempts: LeadVoiceCallAttempt[]
}

export type LeadVoiceCallTranscriptLine = {
  id: string
  direction: "inbound" | "outbound"
  body: string
  timestamp: string
}

export type LeadVoiceCallTranscript = {
  items: LeadVoiceCallTranscriptLine[]
}

export type LeadVoiceCallsQueryParams = {
  from: string
  to: string
  status?: LeadVoiceCallStatus
  trigger?: LeadVoiceCallTrigger
  interest?: LeadVoiceInterestLevel
  connection?: LeadVoiceConnectionQuality
  projectId?: string
  search?: string
  page?: number
  limit?: number
}

/** `GET admin/customer/lead-voice-calls/calls/by-session/:sessionId`. */
export type LeadVoiceSessionDrawer = {
  sessionId: string
  latestCallId: string | null
  customerName: string
  phone: string
  hasWhatsappConversation: boolean
}

export type OpenLeadVoiceSessionInput = {
  readonly sessionId: string
  readonly channel: LeadVoiceDrawerChannel
}
