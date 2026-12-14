import React from "react"
import { Chip, Tooltip } from "@mui/material"
import { leadVoiceCallsStrings as s } from "../../../i18n/locales/lead-voice-calls.strings"
import { LEAD_VOICE_STATUS_VISUAL } from "../business-logic/lead-voice-call-visuals"
import type { LeadVoiceCallStatus } from "../types/lead-voice-calls.types"

const IN_FLIGHT: readonly LeadVoiceCallStatus[] = ["scheduled", "dialing", "in_progress"]

type Props = { status: LeadVoiceCallStatus }

/** Outcome chip: icon + text (never color alone); in-flight states are outlined. */
export default function LeadVoiceCallStatusChipCP({ status }: Props): React.ReactElement {
  const { palette, Icon } = LEAD_VOICE_STATUS_VISUAL[status]
  const isInFlight = IN_FLIGHT.includes(status)
  return (
    <Tooltip title={s.statusHint[status]} enterDelay={400}>
      <Chip
        size="small"
        icon={<Icon />}
        color={palette === "grey" ? "default" : palette}
        variant={isInFlight ? "outlined" : "filled"}
        label={s.status[status]}
      />
    </Tooltip>
  )
}
