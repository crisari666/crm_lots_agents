import type { LeadJourneyEvent } from "../types/lead-journey.types"

export type LeadJourneyDayGroup = {
  readonly dayKey: string
  readonly label: string
  readonly events: readonly LeadJourneyEvent[]
}

const BOGOTA_TIME_ZONE = "America/Bogota"

function bogotaDayKey(iso: string): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: BOGOTA_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(iso))
}

function bogotaDayLabel(iso: string): string {
  return new Intl.DateTimeFormat("es-CO", {
    timeZone: BOGOTA_TIME_ZONE,
    day: "numeric",
    month: "short",
  }).format(new Date(iso))
}

/** Groups timed events by Bogotá calendar day; undated events go last. */
export function groupJourneyEventsByDay(
  events: readonly LeadJourneyEvent[]
): LeadJourneyDayGroup[] {
  const groups: LeadJourneyDayGroup[] = []
  const undated: LeadJourneyEvent[] = []
  for (const event of events) {
    if (!event.hasPreciseTime || !event.at) {
      undated.push(event)
      continue
    }
    const dayKey = bogotaDayKey(event.at)
    const last = groups[groups.length - 1]
    if (last && last.dayKey === dayKey) {
      groups[groups.length - 1] = { ...last, events: [...last.events, event] }
      continue
    }
    groups.push({ dayKey, label: bogotaDayLabel(event.at), events: [event] })
  }
  if (undated.length > 0) {
    groups.push({ dayKey: "undated", label: "", events: undated })
  }
  return groups
}

export function formatJourneyClock(iso: string): string {
  return new Intl.DateTimeFormat("es-CO", {
    timeZone: BOGOTA_TIME_ZONE,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(iso))
}

/** Bogotá calendar date plus clock, used on the marketing brief. */
export function formatJourneyWhen(iso: string): string {
  return new Intl.DateTimeFormat("es-CO", {
    timeZone: BOGOTA_TIME_ZONE,
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(iso))
}
