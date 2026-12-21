import { Box, Stack, Typography } from "@mui/material"
import { formatJourneyClock } from "../business-logic/group-journey-events-by-day"
import { formatJourneyOffset } from "../business-logic/format-journey-elapsed"
import { journeyEventDetail, journeyEventTitle } from "../business-logic/lead-journey-copy"
import type { LeadJourneyEvent } from "../types/lead-journey.types"

type Props = {
  event: LeadJourneyEvent
  arrivedAt: string
  isLast: boolean
}

/** One happened milestone on the vertical spine. */
export default function LeadJourneyEventRowCP({ event, arrivedAt, isLast }: Props) {
  const detail = journeyEventDetail(event)
  const offset =
    event.hasPreciseTime && event.at ? formatJourneyOffset(arrivedAt, event.at) : ""
  return (
    <Stack component="li" direction="row" spacing={1.5} sx={{ listStyle: "none" }}>
      <Stack alignItems="center" sx={{ width: 18 }}>
        <Box
          aria-hidden
          sx={{
            width: 10,
            height: 10,
            mt: 0.7,
            borderRadius: "50%",
            bgcolor: "primary.main",
          }}
        />
        {!isLast ? (
          <Box aria-hidden sx={{ flex: 1, width: 2, minHeight: 18, bgcolor: "divider", mt: 0.5 }} />
        ) : null}
      </Stack>
      <Box sx={{ pb: isLast ? 0 : 1.75, flex: 1, minWidth: 0 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="baseline" spacing={1}>
          <Typography variant="body2" fontWeight={600}>
            {journeyEventTitle(event)}
          </Typography>
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ fontVariantNumeric: "tabular-nums", flexShrink: 0 }}
          >
            {event.hasPreciseTime && event.at ? formatJourneyClock(event.at) : ""}
            {offset ? ` · ${offset}` : ""}
          </Typography>
        </Stack>
        {detail ? (
          <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.25 }}>
            {detail}
            {event.actorName && event.kind !== "voice_attempt" ? ` · ${event.actorName}` : ""}
          </Typography>
        ) : event.actorName ? (
          <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.25 }}>
            {event.actorName}
          </Typography>
        ) : null}
      </Box>
    </Stack>
  )
}
