import React from "react"
import { Chip, Tooltip } from "@mui/material"
import { leadVoiceCallsStrings } from "../../../i18n/locales/lead-voice-calls.strings"
import { LEAD_VOICE_INTEREST_PALETTE } from "../business-logic/lead-voice-analysis-visuals"
import type { LeadVoiceInterestLevel } from "../types/lead-voice-calls.types"

const s = leadVoiceCallsStrings.analysis

type Props = {
  readonly level?: LeadVoiceInterestLevel
  readonly score?: number
}

/** Interest level of a call/lead; an em dash when the call was not analyzed yet. */
export default function LeadVoiceInterestChipCP({ level, score }: Props): React.ReactElement {
  if (!level) return <span aria-label={s.emptyTitle}>{s.noAnalysis}</span>
  const palette = LEAD_VOICE_INTEREST_PALETTE[level]
  const chip = (
    <Chip
      size="small"
      variant={level === "high" ? "filled" : "outlined"}
      color={palette === "grey" ? "default" : palette}
      label={s.interestLevel[level]}
    />
  )
  return score === undefined ? chip : <Tooltip title={s.interestScore(score)}>{chip}</Tooltip>
}
