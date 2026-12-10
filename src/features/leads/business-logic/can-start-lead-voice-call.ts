import type { LeadListItem } from "../types/leads.types"

/** True when the lead has enough phone digits for an outbound AI voice dial. */
export function hasDialableLeadPhone(lead: LeadListItem): boolean {
  const digits = lead.phone.replace(/\D/g, "")
  return digits.length >= 7
}

/**
 * True when a voice dial looks actively in flight.
 * Stale `in_progress` (call ended without status update) must not block redial;
 * backend enforces a short active TTL.
 */
export function isLeadVoiceCallBlocked(lead: LeadListItem): boolean {
  return lead.leadSession?.voiceCallStatus?.trim() === "dialing"
}
