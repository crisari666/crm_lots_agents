export type CustomerMarketingResumeRank = {
  name: string
  count: number
}

export type CustomerMarketingResumeAdvisorCalls = {
  scheduledCount: number
  completedCount: number
  pendingCount: number
  cancelledOnlyCount: number
  neverScheduledCount: number
  botScheduledCount: number
  officeScheduledCount: number
}

export type CustomerMarketingResume = {
  customerCount: number
  arrivedFrom?: string
  arrivedTo?: string
  averageContacts: number
  campaigns: CustomerMarketingResumeRank[]
  forms: CustomerMarketingResumeRank[]
  unknownCampaignCount: number
  unknownFormCount: number
  advisorCalls: CustomerMarketingResumeAdvisorCalls
}
