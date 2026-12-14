import React from "react"
import { Box, ButtonBase, Stack, Tooltip } from "@mui/material"
import moment from "moment"
import { leadVoiceCallsStrings as s } from "../../../i18n/locales/lead-voice-calls.strings"
import { formatCallDuration } from "../business-logic/format-call-duration"
import { LEAD_VOICE_STATUS_VISUAL, resolveStatusColor } from "../business-logic/lead-voice-call-visuals"
import type { LeadVoiceCallAttempt } from "../types/lead-voice-calls.types"

const NODE_SIZE = 26
const ICON_SIZE = 15

type Props = {
  attempts: readonly LeadVoiceCallAttempt[]
  selectedCallId?: string | null
  onOpenCall: (callId: string) => void
}

/** Horizontal "ladder" of a lead's attempts: one node per call, joined by a line, clickable. */
export default function LeadVoiceAttemptLadderCP({ attempts, selectedCallId = null, onOpenCall }: Props): React.ReactElement {
  return (
    <Stack direction="row" alignItems="center" role="list" aria-label={s.attemptsCount(attempts.length)}>
      {attempts.map((attempt, index) => {
        const { Icon } = LEAD_VOICE_STATUS_VISUAL[attempt.status]
        const label = s.attemptTooltip(
          attempt.attempt,
          s.status[attempt.status],
          moment(attempt.startedAt).format("DD MMM HH:mm"),
          formatCallDuration(attempt.durationSeconds, s.noDuration)
        )
        const isSelected = attempt.callId === selectedCallId
        return (
          <Stack key={attempt.callId} direction="row" alignItems="center" role="listitem">
            {index > 0 ? <Box aria-hidden sx={{ width: 10, height: 2, bgcolor: "divider" }} /> : null}
            <Tooltip title={label}>
              <ButtonBase
                aria-label={label}
                onClick={(event) => {
                  event.stopPropagation()
                  onOpenCall(attempt.callId)
                }}
                sx={{
                  width: NODE_SIZE,
                  height: NODE_SIZE,
                  borderRadius: "50%",
                  color: "common.white",
                  bgcolor: resolveStatusColor(attempt.status),
                  outline: isSelected ? "2px solid" : "none",
                  outlineColor: "text.primary",
                  outlineOffset: 2,
                  transition: "transform 150ms, box-shadow 150ms",
                  "&:hover": { transform: "scale(1.12)", boxShadow: 2 },
                  "&.Mui-focusVisible": { outline: "2px solid", outlineColor: "primary.main", outlineOffset: 2 },
                }}
              >
                <Icon sx={{ fontSize: ICON_SIZE }} />
              </ButtonBase>
            </Tooltip>
          </Stack>
        )
      })}
    </Stack>
  )
}
