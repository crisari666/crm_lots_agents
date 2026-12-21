const MS_PER_MINUTE = 60_000
const MS_PER_HOUR = 3_600_000
const MS_PER_DAY = 86_400_000

/** Compact Spanish elapsed time from arrival until now. */
export function formatJourneyElapsed(elapsedMs: number): string {
  const safeMs = Math.max(0, elapsedMs)
  const days = Math.floor(safeMs / MS_PER_DAY)
  const hours = Math.floor((safeMs % MS_PER_DAY) / MS_PER_HOUR)
  const minutes = Math.floor((safeMs % MS_PER_HOUR) / MS_PER_MINUTE)
  if (days > 0) {
    return hours > 0 ? `${days} d ${hours} h` : `${days} d`
  }
  if (hours > 0) {
    return minutes > 0 ? `${hours} h ${minutes} min` : `${hours} h`
  }
  if (minutes > 0) {
    return `${minutes} min`
  }
  return "menos de 1 min"
}

/** Offset from arrival as a short `+2 h 10 min` label. */
export function formatJourneyOffset(arrivedAt: string, at: string): string {
  const elapsedMs = new Date(at).getTime() - new Date(arrivedAt).getTime()
  if (!Number.isFinite(elapsedMs) || elapsedMs < 0) {
    return ""
  }
  return `+${formatJourneyElapsed(elapsedMs)}`
}
