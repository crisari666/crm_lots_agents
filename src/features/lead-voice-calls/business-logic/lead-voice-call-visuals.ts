import type { ElementType } from "react"
import {
  CallEndOutlined,
  EventAvailableOutlined,
  PhoneDisabledOutlined,
  PhoneForwardedOutlined,
  PhoneInTalkOutlined,
  ScheduleOutlined,
  ThumbDownOutlined,
  VoicemailOutlined,
} from "@mui/icons-material"
import type { LeadVoiceCallStatus } from "../types/lead-voice-calls.types"

export type LeadVoiceStatusPaletteKey = "success" | "warning" | "error" | "info" | "primary" | "secondary" | "grey"

type StatusVisual = { palette: LeadVoiceStatusPaletteKey; Icon: ElementType }

/** Semantic color + icon per status so the outcome never relies on color alone. */
export const LEAD_VOICE_STATUS_VISUAL: Record<LeadVoiceCallStatus, StatusVisual> = {
  scheduled: { palette: "grey", Icon: ScheduleOutlined },
  dialing: { palette: "info", Icon: PhoneForwardedOutlined },
  in_progress: { palette: "info", Icon: PhoneInTalkOutlined },
  booked: { palette: "success", Icon: EventAvailableOutlined },
  declined: { palette: "warning", Icon: ThumbDownOutlined },
  voicemail: { palette: "secondary", Icon: VoicemailOutlined },
  failed: { palette: "error", Icon: PhoneDisabledOutlined },
  completed: { palette: "primary", Icon: CallEndOutlined },
}

/** Display order of statuses (most valuable outcome first). */
export const LEAD_VOICE_STATUS_ORDER: readonly LeadVoiceCallStatus[] = [
  "booked",
  "completed",
  "declined",
  "voicemail",
  "failed",
  "in_progress",
  "dialing",
  "scheduled",
]

/** Resolves a theme color path usable in `sx` (`success.main`, `grey.500`). */
export function resolveStatusColor(status: LeadVoiceCallStatus, shade: "main" | "dark" | "light" = "main"): string {
  const { palette } = LEAD_VOICE_STATUS_VISUAL[status]
  if (palette === "grey") return shade === "light" ? "grey.300" : shade === "dark" ? "grey.700" : "grey.500"
  return `${palette}.${shade}`
}
