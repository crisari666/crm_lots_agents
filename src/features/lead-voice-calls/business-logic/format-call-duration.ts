const SECONDS_PER_MINUTE = 60
const SECONDS_PER_HOUR = 3600

/** `m:ss` (or `h:mm:ss`) for a duration in seconds; `fallback` when unknown. */
export function formatCallDuration(seconds: number | undefined, fallback: string): string {
  if (seconds === undefined || Number.isNaN(seconds)) return fallback
  const total = Math.max(0, Math.round(seconds))
  const hours = Math.floor(total / SECONDS_PER_HOUR)
  const minutes = Math.floor((total % SECONDS_PER_HOUR) / SECONDS_PER_MINUTE)
  const rest = String(total % SECONDS_PER_MINUTE).padStart(2, "0")
  if (hours > 0) return `${hours}:${String(minutes).padStart(2, "0")}:${rest}`
  return `${minutes}:${rest}`
}

/** Offset between two ISO instants as `m:ss`. */
export function formatOffsetFrom(startIso: string, atIso: string): string {
  const seconds = (new Date(atIso).getTime() - new Date(startIso).getTime()) / 1000
  return formatCallDuration(seconds, "0:00")
}
