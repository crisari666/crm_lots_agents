import type { LeadVoiceRetryPolicy } from "../../lead-assistant/types/lead-assistant.types"

export const RETRY_MAX_DELAYS = 10
export const RETRY_MIN_DELAY_MINUTES = 1
export const RETRY_MAX_DELAY_MINUTES = 10_080
const MINUTES_PER_HOUR = 60

export const RETRY_PRESET_ROUNDS: readonly number[] = [10, 10, 10, 180, 180]
export const RETRY_PRESET_SINGLE: readonly number[] = [10]

/** Shortest wait first; incomplete (non numeric) entries stay last so a row being typed does not vanish. */
export function sortDelaysAscending(delays: readonly number[]): number[] {
  return [...delays].sort((left, right) => {
    if (!Number.isFinite(left)) return Number.isFinite(right) ? 1 : 0
    if (!Number.isFinite(right)) return -1
    return left - right
  })
}

/** Total calls = the first call plus one per retry delay. */
export function countTotalCalls(delays: readonly number[]): number {
  return delays.length + 1
}

/** Minutes between the first call and the last one. */
export function sumDelaysMinutes(delays: readonly number[]): number {
  return delays.reduce((total, delay) => total + delay, 0)
}

/** Human span such as "6 h 20 min" or "10 min". */
export function formatMinutesSpan(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / MINUTES_PER_HOUR)
  const minutes = totalMinutes % MINUTES_PER_HOUR
  if (hours === 0) return `${minutes} min`
  return minutes === 0 ? `${hours} h` : `${hours} h ${minutes} min`
}

export function isDelayValid(minutes: number): boolean {
  return Number.isInteger(minutes) && minutes >= RETRY_MIN_DELAY_MINUTES && minutes <= RETRY_MAX_DELAY_MINUTES
}

export function isWindowValid(policy: Pick<LeadVoiceRetryPolicy, "windowStartHour" | "windowEndHour">): boolean {
  return policy.windowStartHour >= 0 && policy.windowEndHour <= 24 && policy.windowStartHour < policy.windowEndHour
}

export function isRetryPolicyValid(policy: LeadVoiceRetryPolicy): boolean {
  return policy.retryDelaysMinutes.every(isDelayValid) && isWindowValid(policy)
}

export function isSameRetryPolicy(left: LeadVoiceRetryPolicy | null, right: LeadVoiceRetryPolicy | null): boolean {
  if (left == null || right == null) return left === right
  return (
    left.windowStartHour === right.windowStartHour &&
    left.windowEndHour === right.windowEndHour &&
    left.fallbackToAgent === right.fallbackToAgent &&
    left.retryDelaysMinutes.length === right.retryDelaysMinutes.length &&
    left.retryDelaysMinutes.every((delay, index) => delay === right.retryDelaysMinutes[index])
  )
}
