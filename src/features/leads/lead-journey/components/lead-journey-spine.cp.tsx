import { Box, Typography } from "@mui/material"
import { groupJourneyEventsByDay } from "../business-logic/group-journey-events-by-day"
import type { LeadJourneyEvent, LeadJourneyPending } from "../types/lead-journey.types"
import LeadJourneyEventRowCP from "./lead-journey-event-row.cp"
import LeadJourneyPendingRowCP from "./lead-journey-pending-row.cp"

type Props = {
  events: readonly LeadJourneyEvent[]
  pending: readonly LeadJourneyPending[]
  arrivedAt: string
}

/** Day-grouped vertical spine of happened events, then hollow pending steps. */
export default function LeadJourneySpineCP({ events, pending, arrivedAt }: Props) {
  const groups = groupJourneyEventsByDay(events)
  return (
    <Box>
      {groups.map((group) => (
        <Box key={group.dayKey} sx={{ mb: 2 }}>
          {group.label ? (
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ display: "block", mb: 1, fontWeight: 600 }}
            >
              {group.label}
            </Typography>
          ) : null}
          <Box component="ol" sx={{ m: 0, p: 0 }}>
            {group.events.map((event, index) => (
              <LeadJourneyEventRowCP
                key={event.id}
                event={event}
                arrivedAt={arrivedAt}
                isLast={index === group.events.length - 1 && pending.length === 0}
              />
            ))}
          </Box>
        </Box>
      ))}
      {pending.length > 0 ? (
        <Box component="ol" sx={{ m: 0, p: 0 }}>
          {pending.map((item, index) => (
            <LeadJourneyPendingRowCP
              key={item.kind}
              item={item}
              isLast={index === pending.length - 1}
            />
          ))}
        </Box>
      ) : null}
    </Box>
  )
}
