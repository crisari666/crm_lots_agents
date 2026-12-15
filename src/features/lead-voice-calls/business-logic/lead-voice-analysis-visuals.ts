import type { LeadVoiceStatusPaletteKey } from "./lead-voice-call-visuals"
import type { LeadVoiceConnectionQuality, LeadVoiceInterestLevel } from "../types/lead-voice-calls.types"

/** Semantic palette per interest level (the label always accompanies the color). */
export const LEAD_VOICE_INTEREST_PALETTE: Record<LeadVoiceInterestLevel, LeadVoiceStatusPaletteKey> = {
  high: "success",
  medium: "info",
  low: "warning",
  none: "grey",
}

export const LEAD_VOICE_CONNECTION_PALETTE: Record<LeadVoiceConnectionQuality, LeadVoiceStatusPaletteKey> = {
  good: "success",
  poor: "error",
  none: "warning",
}

export const LEAD_VOICE_INTEREST_LEVELS: readonly LeadVoiceInterestLevel[] = ["high", "medium", "low", "none"]
export const LEAD_VOICE_CONNECTION_QUALITIES: readonly LeadVoiceConnectionQuality[] = ["good", "poor", "none"]

/** Theme color path (`success.main`, `grey.500`) usable in `sx`. */
export function resolvePaletteColor(palette: LeadVoiceStatusPaletteKey): string {
  return palette === "grey" ? "grey.500" : `${palette}.main`
}
