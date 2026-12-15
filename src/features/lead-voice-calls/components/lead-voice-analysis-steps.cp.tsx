import React from "react"
import { Box, Stack, Typography } from "@mui/material"
import { CheckCircleOutline, RadioButtonUnchecked, RemoveCircleOutline } from "@mui/icons-material"
import { leadVoiceCallsStrings } from "../../../i18n/locales/lead-voice-calls.strings"
import type { LeadVoiceFlowStepResult } from "../types/lead-voice-calls.types"

const s = leadVoiceCallsStrings.analysis

function StepRow({ step }: { step: LeadVoiceFlowStepResult }): React.ReactElement {
  const isDone = step.applicable && step.answered
  const state = !step.applicable ? s.stepSkipped : isDone ? s.stepAnswered : s.stepPending
  const Icon = !step.applicable ? RemoveCircleOutline : isDone ? CheckCircleOutline : RadioButtonUnchecked
  const color = !step.applicable ? "text.disabled" : isDone ? "success.main" : "text.secondary"
  return (
    <Stack component="li" direction="row" spacing={1} alignItems="center" sx={{ py: 0.5 }}>
      <Icon sx={{ fontSize: 18, color }} aria-hidden />
      <Typography
        variant="body2"
        sx={{ flex: 1, color: step.applicable ? "text.primary" : "text.disabled" }}
      >
        {s.step[step.key]}
      </Typography>
      <Typography variant="caption" color="text.secondary">
        {state}
      </Typography>
    </Stack>
  )
}

/** The script questions of the call and whether the lead answered each one. */
export default function LeadVoiceAnalysisStepsCP({ steps }: { steps: LeadVoiceFlowStepResult[] }): React.ReactElement {
  return (
    <Box>
      <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 0.5 }}>
        {s.stepsTitle}
      </Typography>
      <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0 }}>
        {steps.map((step) => (
          <StepRow key={step.key} step={step} />
        ))}
      </Box>
    </Box>
  )
}
