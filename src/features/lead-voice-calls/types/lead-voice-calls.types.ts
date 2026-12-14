import type { LeadVoiceCallStatus } from "../../lead-conversations/types/lead-conversations.types"

export type { LeadVoiceCallStatus }

export type LeadVoiceCallTrigger = "auto" | "manual" | "retry"

export type LeadVoiceCallsView = "calls" | "leads"

export type LeadVoiceCallEvent = {
  status: LeadVoiceCallStatus
  at: string
}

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
  failureReason?: "no_capacity" | "dial_error" | "no_answer"
  hasTranscript: boolean
  events: LeadVoiceCallEvent[]
}

export type LeadVoiceCallAttempt = {
  callId: string
  attempt: number
  status: LeadVoiceCallStatus
  trigger: LeadVoiceCallTrigger
  startedAt: string
  durationSeconds?: number
  hasTranscript: boolean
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
  projectId?: string
  search?: string
  page?: number
  limit?: number
}
