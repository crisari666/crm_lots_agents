import React from "react"
import { Alert, Box, Button, Chip, CircularProgress, Stack, Typography } from "@mui/material"
import { AutoAwesomeOutlined } from "@mui/icons-material"
import moment from "moment"
import { useAppDispatch, useAppSelector } from "../../../app/hooks"
import { leadVoiceCallsStrings } from "../../../i18n/locales/lead-voice-calls.strings"
import {
  LEAD_VOICE_CONNECTION_PALETTE,
  LEAD_VOICE_INTEREST_PALETTE,
} from "../business-logic/lead-voice-analysis-visuals"
import { analyzeLeadVoiceCallThunk } from "../slice/lead-voice-calls.slice"
import type { LeadVoiceCallAnalysis, LeadVoiceCallItem } from "../types/lead-voice-calls.types"
import LeadVoiceAnalysisQuestionsCP from "./lead-voice-analysis-questions.cp"
import LeadVoiceAnalysisStepsCP from "./lead-voice-analysis-steps.cp"
import LeadVoiceScoreBarCP from "./lead-voice-score-bar.cp"

const s = leadVoiceCallsStrings.analysis

function AnalyzeButton({ callId, hasAnalysis }: { callId: string; hasAnalysis: boolean }): React.ReactElement {
  const dispatch = useAppDispatch()
  const analyzing = useAppSelector((state) => state.leadVoiceCalls.analyzing)
  return (
    <Button
      size="small"
      variant={hasAnalysis ? "text" : "contained"}
      disabled={analyzing}
      startIcon={analyzing ? <CircularProgress size={14} color="inherit" /> : <AutoAwesomeOutlined fontSize="small" />}
      onClick={() => void dispatch(analyzeLeadVoiceCallThunk(callId))}
    >
      {analyzing ? s.analyzing : hasAnalysis ? s.reanalyze : s.analyze}
    </Button>
  )
}

function AnalyzeError(): React.ReactElement | null {
  const error = useAppSelector((state) => state.leadVoiceCalls.analyzeError)
  return error ? (
    <Alert severity="error" sx={{ mb: 1.5 }}>
      {error}
    </Alert>
  ) : null
}

function EmptyAnalysis({ call }: { call: LeadVoiceCallItem }): React.ReactElement {
  return (
    <Box sx={{ textAlign: "center", py: 4, px: 2 }}>
      <AutoAwesomeOutlined sx={{ fontSize: 32, color: "text.disabled" }} aria-hidden />
      <Typography variant="subtitle1" fontWeight={700} sx={{ mt: 1 }}>
        {s.emptyTitle}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, mb: 2 }}>
        {call.hasTranscript ? s.emptyHint : s.noTranscriptHint}
      </Typography>
      {call.analysisError ? (
        <Typography variant="caption" color="error" sx={{ display: "block", mb: 1.5 }}>
          {s.failedPrevious}
        </Typography>
      ) : null}
      {call.hasTranscript ? <AnalyzeButton callId={call.callId} hasAnalysis={false} /> : null}
    </Box>
  )
}

function Headline({ analysis, isRedial }: { analysis: LeadVoiceCallAnalysis; isRedial: boolean }): React.ReactElement {
  const connectionPalette = LEAD_VOICE_CONNECTION_PALETTE[analysis.connection]
  const interestPalette = LEAD_VOICE_INTEREST_PALETTE[analysis.interestLevel]
  return (
    <Stack spacing={1.75}>
      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap alignItems="center">
        <Chip
          size="small"
          variant="outlined"
          color={connectionPalette === "grey" ? "default" : connectionPalette}
          label={`${s.connectionLabel}: ${s.connection[analysis.connection]}`}
        />
        <Chip size="small" variant="outlined" label={s.leadChoice[analysis.leadChoice]} />
        {analysis.declined ? <Chip size="small" color="warning" variant="outlined" label={s.flags.declined} /> : null}
        {analysis.hostile ? <Chip size="small" color="error" variant="outlined" label={s.flags.hostile} /> : null}
        {analysis.whatsappRequested ? <Chip size="small" color="info" variant="outlined" label={s.flags.whatsappRequested} /> : null}
      </Stack>
      {analysis.connectionReason ? (
        <Typography variant="body2" color="text.secondary">
          {analysis.connectionReason}
        </Typography>
      ) : null}
      {isRedial ? <Alert severity="info">{s.redialNote}</Alert> : null}
      <LeadVoiceScoreBarCP
        label={`${s.interestLabel} · ${s.interestLevel[analysis.interestLevel]}`}
        value={analysis.interestScore}
        color={interestPalette === "grey" || interestPalette === "secondary" ? "primary" : interestPalette}
        caption={analysis.hasProjectInterest ? s.questionsInterestHint : undefined}
      />
      <LeadVoiceScoreBarCP
        label={s.flowLabel}
        value={analysis.flowScore}
        color="primary"
        caption={s.flowSteps(analysis.completedSteps, analysis.applicableSteps)}
      />
    </Stack>
  )
}

/** AI audit of a call: connection, interest, script completion and the lead's project questions. */
export default function LeadVoiceCallAnalysisCP({ callId }: { callId: string }): React.ReactElement {
  const call = useAppSelector(
    (state) => state.leadVoiceCalls.detail?.call ?? state.leadVoiceCalls.calls.find((row) => row.callId === callId)
  )
  if (!call) return <Box sx={{ p: 2.5 }} />
  const { analysis } = call
  return (
    <Box sx={{ p: 2.5 }}>
      <AnalyzeError />
      {!analysis ? (
        <EmptyAnalysis call={call} />
      ) : (
        <Stack spacing={2.5}>
          <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={1}>
            <Box>
              <Typography variant="subtitle1" fontWeight={700}>
                {s.title}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {s.subtitle}
              </Typography>
            </Box>
            {call.hasTranscript ? <AnalyzeButton callId={call.callId} hasAnalysis /> : null}
          </Stack>
          <Headline analysis={analysis} isRedial={call.failureReason === "poor_connection"} />
          <LeadVoiceAnalysisQuestionsCP questions={analysis.projectQuestions} />
          <LeadVoiceAnalysisStepsCP steps={analysis.steps} />
          <Typography variant="caption" color="text.secondary">
            {s.analyzedAt(moment(analysis.analyzedAt).fromNow())} · {analysis.model}
          </Typography>
        </Stack>
      )}
    </Box>
  )
}
