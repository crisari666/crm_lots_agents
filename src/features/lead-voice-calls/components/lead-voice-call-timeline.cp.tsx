import React from "react"
import { Box, Stack, Typography } from "@mui/material"
import moment from "moment"
import { leadVoiceCallsStrings as s } from "../../../i18n/locales/lead-voice-calls.strings"
import { formatOffsetFrom } from "../business-logic/format-call-duration"
import { LEAD_VOICE_STATUS_VISUAL, resolveStatusColor } from "../business-logic/lead-voice-call-visuals"
import type { LeadVoiceCallEvent } from "../types/lead-voice-calls.types"

const DOT_SIZE = 22

type Props = { events: readonly LeadVoiceCallEvent[]; startedAt: string }

/** Vertical status history of one call: what happened and how long after the dial started. */
export default function LeadVoiceCallTimelineCP({ events, startedAt }: Props): React.ReactElement {
  return (
    <Box component="ol" aria-label={s.timelineTitle} sx={{ listStyle: "none", m: 0, p: 0 }}>
      {events.map((event, index) => {
        const { Icon } = LEAD_VOICE_STATUS_VISUAL[event.status]
        const isLast = index === events.length - 1
        return (
          <Stack key={`${event.status}-${event.at}`} component="li" direction="row" spacing={1.5}>
            <Stack alignItems="center" sx={{ width: DOT_SIZE }}>
              <Box
                aria-hidden
                sx={{
                  width: DOT_SIZE,
                  height: DOT_SIZE,
                  borderRadius: "50%",
                  display: "grid",
                  placeItems: "center",
                  color: "common.white",
                  bgcolor: resolveStatusColor(event.status),
                }}
              >
                <Icon sx={{ fontSize: 14 }} />
              </Box>
              {!isLast ? <Box aria-hidden sx={{ flex: 1, width: 2, minHeight: 14, bgcolor: "divider" }} /> : null}
            </Stack>
            <Box sx={{ pb: isLast ? 0 : 1.5, flex: 1 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="baseline">
                <Typography variant="body2" fontWeight={600}>
                  {s.status[event.status]}
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ fontVariantNumeric: "tabular-nums" }}>
                  {moment(event.at).format("HH:mm:ss")}
                  {index > 0 ? ` · ${s.timelineOffset(formatOffsetFrom(startedAt, event.at))}` : ""}
                </Typography>
              </Stack>
              <Typography variant="caption" color="text.secondary">
                {s.statusHint[event.status]}
              </Typography>
            </Box>
          </Stack>
        )
      })}
    </Box>
  )
}
