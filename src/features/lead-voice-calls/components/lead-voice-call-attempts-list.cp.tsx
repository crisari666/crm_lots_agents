import React from "react"
import { List, ListItemButton, ListItemText, Stack, Typography } from "@mui/material"
import moment from "moment"
import { leadVoiceCallsStrings as s } from "../../../i18n/locales/lead-voice-calls.strings"
import { formatCallDuration } from "../business-logic/format-call-duration"
import type { LeadVoiceCallAttempt } from "../types/lead-voice-calls.types"
import LeadVoiceCallStatusChipCP from "./lead-voice-call-status-chip.cp"

type Props = {
  attempts: readonly LeadVoiceCallAttempt[]
  currentCallId: string
  onOpenCall: (callId: string) => void
}

/** Every attempt of the same lead, newest first; selecting one swaps the drawer to that call. */
export default function LeadVoiceCallAttemptsListCP({ attempts, currentCallId, onOpenCall }: Props): React.ReactElement {
  return (
    <List disablePadding aria-label={s.attemptsCount(attempts.length)}>
      {[...attempts].reverse().map((attempt) => {
        const isCurrent = attempt.callId === currentCallId
        return (
          <ListItemButton
            key={attempt.callId}
            selected={isCurrent}
            onClick={() => !isCurrent && onOpenCall(attempt.callId)}
            aria-current={isCurrent ? "true" : undefined}
            sx={{ px: 2.5, py: 1.25, gap: 1.5 }}
          >
            <ListItemText
              disableTypography
              primary={
                <Stack direction="row" spacing={1} alignItems="baseline">
                  <Typography variant="body2" fontWeight={600}>
                    {s.attemptLabel(attempt.attempt)}
                  </Typography>
                  {isCurrent ? (
                    <Typography variant="caption" color="primary">
                      {s.currentAttempt}
                    </Typography>
                  ) : null}
                </Stack>
              }
              secondary={
                <Typography variant="caption" color="text.secondary" sx={{ fontVariantNumeric: "tabular-nums" }}>
                  {moment(attempt.startedAt).format("DD MMM · HH:mm")} · {s.trigger[attempt.trigger]} ·{" "}
                  {formatCallDuration(attempt.durationSeconds, s.noDuration)}
                </Typography>
              }
            />
            <LeadVoiceCallStatusChipCP status={attempt.status} />
          </ListItemButton>
        )
      })}
    </List>
  )
}
