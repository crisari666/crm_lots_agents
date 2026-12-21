import { leadsStrings as s } from "../../../../i18n/locales/leads.strings"
import type {
  LeadJourneyEvent,
  LeadJourneyPending,
  LeadJourneyPhase,
} from "../types/lead-journey.types"

export const LEAD_JOURNEY_RAIL_PHASES: readonly LeadJourneyPhase[] = [
  "arrived",
  "contacted",
  "qualifying",
  "booked",
  "assigned",
  "attended",
  "converted",
]

export function journeyPhaseLabel(phase: LeadJourneyPhase): string {
  return s.journeyPhase[phase]
}

export function journeyEventTitle(event: LeadJourneyEvent): string {
  return s.journeyKind[event.kind]
}

export function journeyPendingTitle(item: LeadJourneyPending): string {
  return s.journeyPending[item.kind]
}

export function journeyEventDetail(event: LeadJourneyEvent): string {
  const meta = event.meta ?? {}
  if (event.kind === "arrived") {
    return event.detail ?? ""
  }
  if (event.kind === "session_started" && typeof meta.flowVersion === "string") {
    return s.journeyFlowVersion[meta.flowVersion] ?? meta.flowVersion
  }
  if (event.kind === "score") {
    const step = typeof meta.step === "string" ? meta.step : ""
    const points = typeof meta.points === "number" ? meta.points : ""
    return [step, points !== "" ? `+${points}` : ""].filter(Boolean).join(" ")
  }
  if (event.kind === "voice_attempt") {
    const attempt = typeof meta.attempt === "number" ? s.journeyVoiceAttempt(meta.attempt) : ""
    const status = typeof meta.status === "string" ? s.journeyVoiceStatus[meta.status] ?? meta.status : ""
    const duration =
      typeof meta.durationSeconds === "number" ? s.journeyVoiceDuration(meta.durationSeconds) : ""
    return [attempt, status, duration, event.actorName].filter(Boolean).join(" · ")
  }
  if (event.kind === "call_booked" && typeof meta.scheduledAt === "string") {
    return new Date(meta.scheduledAt).toLocaleString("es-CO", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "America/Bogota",
    })
  }
  return event.detail ?? event.actorName ?? ""
}
