export type CreateCustomerAdminBody = {
  phone: string
  name?: string
  lastName?: string
  email?: string
  user?: string
  /** Initial CRM note → CustomerDescription on customer */
  note?: string
  /** First interestedProjects[].projectId */
  projectId?: string
}

/** Fields returned by `GET /customer/admin` for the admin table. */
export type CustomerAdminListItem = {
  id: string
  name?: string
  lastName?: string
  phone: string
  email?: string
  assignedTo?: string
  /** Office user id who created the customer (customers-ms). */
  createdBy?: string
  /** Current pipeline step id when set. */
  customerStepId?: string
  /** Current pipeline step name. */
  currentStep?: string
  /** Color from customer_steps when available. */
  currentStepColor?: string
  /** ISO time when the current step was last assigned. */
  currentStepSetAt?: string
  /** False when customer disabled in customers-ms. */
  enabled: boolean
  /** True when created from referral flow. */
  isReferral: boolean
  createdAt: string
  /** Project ids of interest (titles resolved from RAG catalog). */
  interestedProjects?: { projectId: string }[]
}

export type CustomerAdminListResponse = {
  items: CustomerAdminListItem[]
  total: number
  stepDistribution: CustomerStepDistributionItem[]
}

export type CustomerStepDistributionItem = {
  customerStepId: string | null
  name: string
  color?: string
  count: number
}

export type ListCustomersAdminParams = {
  /** When true, ignores creation date bounds and queries the full collection (by other filters). */
  omitDateRange?: boolean
  createdFrom?: string
  createdTo?: string
  assignedTo?: string
  /** When set (and no `assignedTo`), only customers whose `assignedTo` is in this list. */
  assignedToIn?: string[]
  /** When true (and no `assignedTo`), only customers with no assignee. */
  unassignedOnly?: boolean
  /** When set, filter by customer creator office user id. */
  createdBy?: string
  /** When true, only active customers (`enabled !== false`, includes legacy docs). Omit = no filter. */
  enabled?: boolean
  /** When set, filter by referral flag. */
  isReferral?: boolean
  search?: string
  /** Filter list to customers currently on this pipeline step. */
  customerStepId?: string
  /** Filter list to customers whose step is in this list (group expansion). */
  customerStepIds?: string[]
  /** Filter list to customers with this id in interestedProjects. */
  projectId?: string
  limit?: number
  skip?: number
}

export type CustomerAdminNote = {
  id: string
  user: string
  date: string
  description: string
}

export type CustomerAdminInterestedProject = {
  projectId: string
  date: string
  addedBy?: string
}

/** Matches `GET admin/customer/:id` and `PATCH` response body. */
export type CustomerAdminDetail = {
  id: string
  name?: string
  lastName?: string
  phone: string
  whatsapp?: string
  email?: string
  documentType?: "cc" | "passport"
  document?: string
  interestedProjects: CustomerAdminInterestedProject[]
  assignedTo?: string
  enabled: boolean
  isReferral: boolean
  isInternational?: boolean
  isProspect?: boolean
  createdBy: string
  createdAt: string
  updatedAt?: string
  notes: CustomerAdminNote[]
}

export type UpdateCustomerAdminBody = {
  name?: string
  lastName?: string
  phone?: string
  whatsapp?: string
  email?: string
  documentType?: "cc" | "passport"
  document?: string
  interestedProjects?: { projectId: string; date?: string }[]
  assignedTo?: string
  enabled?: boolean
  isReferral?: boolean
  isInternational?: boolean
  isProspect?: boolean
}

export type CustomerCallLogAdminOutcome =
  | "answered"
  | "busy"
  | "no_answer"
  | "failed"
  | "canceled"
  | "ringing"
  | "in_progress"
  | "unknown"

export type CustomerCallLogAdminEvent = {
  eventType: string
  timestamp: string
  status?: string
  durationSeconds?: number
  recordingUrl?: string
  transcript?: string
  metadata?: Record<string, unknown>
}

export type CustomerCallLogAdminItem = {
  id: string
  callSid: string
  provider: string
  channel?: "voip" | "meet"
  googleMeetUrl?: string
  recordingDriveFileId?: string
  transcriptDriveDocId?: string
  from?: string
  to?: string
  direction?: string
  durationSeconds?: number
  recordingUrl?: string
  transcript?: string
  text?: string
  status?: string
  customerId?: string
  customerExternalRef?: string
  agentExternalRef?: string
  resolvedOutcome: CustomerCallLogAdminOutcome
  preCompleteEventType?: string
  completedAt?: string
  createdAt: string
  updatedAt: string
  events: CustomerCallLogAdminEvent[]
}

export type ListCallLogsAdminParams = {
  callFrom?: string
  callTo?: string
  outcome?: "all" | "answered" | "busy" | "no_answer"
  channel?: "all" | "voip" | "meet"
  limit?: number
  skip?: number
}

export type ListCallLogsAdminResponse = {
  items: CustomerCallLogAdminItem[]
  total: number
}

export type CustomerAutocompleteItem = {
  id: string
  name?: string
  lastName?: string
  phone: string
  document?: string
  email?: string
}

export type SearchCustomersAutocompleteParams = {
  q: string
  limit?: number
}

export type CustomerEventType =
  | "WHATSAPP_CALL"
  | "WHATSAPP_MESSAGE"
  | "PHONE_CALL"
  | "VIDEO_CALL"
  | "CALL_CRM"
  | "CUSTOM_SENT_LAND"
  | "CUSTOMER_CANCELLED_VISIT_LAND"
  | "CUSTOMER_VISIT_LAND"

export type CustomerEventItem = {
  id: string
  eventType: CustomerEventType
  description: string
  score?: number
  customerId: string
  customerName?: string
  customerLastName?: string
  userId: string
  officeId?: string
  metadata?: Record<string, unknown>
  createdAt: string
  updatedAt: string
}

export type ListCustomerEventsParams = {
  customerId?: string
  dateFrom?: string
  dateTo?: string
  eventType?: CustomerEventType
  officeId?: string
  userId?: string
  limit?: 100 | 200 | 500
  skip?: number
}

export type ListCustomerEventsResponse = {
  items: CustomerEventItem[]
  total: number
  limit: number
  skip: number
}

export type StaffPerformanceReportBody = {
  userIds: string[]
  userDisplayNames?: Record<string, string>
  assignedFrom: string
  assignedTo: string
  callFrom?: string
  callTo?: string
}

export type StaffPerformanceReportRow = {
  userId: string
  displayName: string
  totalAssignedInRange: number
  calls: {
    totalCalls: number
    answered: number
    dontAnswered: number
    failed: number
  }
  attendedCount: number
  unattendedCount: number
  avgTimeToAttendMs: number | null
  steps: Record<string, number>
}

export type StaffPerformanceReportDto = {
  assignedFrom: string
  assignedTo: string
  stepsMeta: Array<{ id: string; name: string; order: number }>
  rows: StaffPerformanceReportRow[]
}

export type ImportCustomerRowPayload = {
  phone: string
  name?: string
  email?: string
  assignedTo?: string
}

export type ImportCustomersAdminBody = {
  customers: ImportCustomerRowPayload[]
}

export type ImportCustomerAdminResultItem =
  | { phone: string; status: 'created'; customerId: string }
  | { phone: string; status: 'already_exists'; customerId: string }
  | { phone: string; status: 'error'; message: string }

export type ImportCustomersAdminResponse = {
  results: ImportCustomerAdminResultItem[]
}

export type CustomerMetaLeadMappedFieldItem = {
  label: string
  value: string
}

export type CustomerMetaLeadMappedFieldsResponse = {
  hasLead: boolean
  canRetrieve: boolean
  leadgenId?: string
  formName?: string
  campaignName?: string
  adName?: string
  items: CustomerMetaLeadMappedFieldItem[]
}

export type CustomerMetadataFieldType = "select" | "text" | "project"

export type CustomerMetadataFieldDefinition = {
  key: string
  type: CustomerMetadataFieldType
  required: boolean
  optionCodes?: string[]
}

export type CustomerMetadataResponse = {
  customerId: string
  fields: CustomerMetadataFieldDefinition[]
  values: Record<string, string>
  completedRequiredCount: number
  requiredCount: number
  isComplete: boolean
  updatedAt?: string
  updatedBy?: string
}

export type UpsertCustomerMetadataBody = {
  values: Record<string, string>
}

export type MetaCapiStepEvent = "Lead" | "Contact" | "Schedule" | "Purchase"

export type SendCustomerMetaCapiEventBody = {
  eventName: MetaCapiStepEvent
  projectId?: string
}

export type SendCustomerMetaCapiEventResponse = {
  sent: true
  eventName: MetaCapiStepEvent
  eventId: string
}
