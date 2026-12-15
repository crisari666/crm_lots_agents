import React, { useEffect } from "react"
import { Alert, Box, Button, ButtonBase, Divider, Paper, Skeleton, Stack, Tooltip, Typography } from "@mui/material"
import { useAppDispatch, useAppSelector } from "../../../app/hooks"
import { leadVoiceCallsStrings as s } from "../../../i18n/locales/lead-voice-calls.strings"
import { formatCallDuration } from "../business-logic/format-call-duration"
import {
  LEAD_VOICE_STATUS_ORDER,
  LEAD_VOICE_STATUS_VISUAL,
  resolveStatusColor,
} from "../business-logic/lead-voice-call-visuals"
import {
  fetchLeadVoiceCallsSummaryThunk,
  fetchLeadVoiceCallsThunk,
  setLeadVoiceCallsFiltersAct,
} from "../slice/lead-voice-calls.slice"
import type { LeadVoiceCallStatus, LeadVoiceCallsSummary } from "../types/lead-voice-calls.types"

const PERCENT = 100
const MIN_SEGMENT_PERCENT = 1.5

type StatProps = { label: string; value: string; hint?: string }

function Stat({ label, value, hint }: StatProps): React.ReactElement {
  return (
    <Box sx={{ flex: 1, minWidth: 120 }}>
      <Typography variant="overline" color="text.secondary" sx={{ lineHeight: 1.4 }}>
        {label}
      </Typography>
      <Typography variant="h4" fontWeight={700} sx={{ fontVariantNumeric: "tabular-nums", lineHeight: 1.1 }}>
        {value}
      </Typography>
      <Typography variant="caption" color="text.secondary" sx={{ display: "block", minHeight: 18 }}>
        {hint ?? ""}
      </Typography>
    </Box>
  )
}

function countOf(summary: LeadVoiceCallsSummary, status: LeadVoiceCallStatus): number {
  return summary.byStatus.find((row) => row.key === status)?.count ?? 0
}

function SummarySkeleton(): React.ReactElement {
  return (
    <Box aria-hidden>
      <Stack direction="row" spacing={3}>
        {[0, 1, 2, 3].map((index) => (
          <Box key={index} sx={{ flex: 1 }}>
            <Skeleton width="50%" />
            <Skeleton variant="text" height={44} width="40%" />
          </Box>
        ))}
      </Stack>
      <Skeleton variant="rounded" height={28} sx={{ mt: 2 }} />
    </Box>
  )
}

/** KPIs of the DeepSeek transcript analysis: interest, script completion, project questions, bad connections. */
function AnalysisKpis({ summary }: { summary: LeadVoiceCallsSummary }): React.ReactElement {
  const questionsPercent = Math.round((summary.callsWithProjectQuestions / summary.analyzedCalls) * PERCENT)
  return (
    <Stack
      direction="row"
      divider={<Divider orientation="vertical" flexItem />}
      spacing={3}
      flexWrap="wrap"
      useFlexGap
      sx={{ mt: 2.5, pt: 2, borderTop: 1, borderColor: "divider" }}
      aria-label={s.analysis.title}
    >
      <Stat
        label={s.analysis.summaryInterest}
        value={`${summary.avgInterestScore}`}
        hint={s.analysis.summaryInterestHint(summary.analyzedCalls)}
      />
      <Stat label={s.analysis.summaryFlow} value={`${summary.avgFlowScore}%`} hint={s.analysis.summaryFlowHint} />
      <Stat
        label={s.analysis.summaryQuestions}
        value={String(summary.callsWithProjectQuestions)}
        hint={s.analysis.summaryQuestionsHint(questionsPercent)}
      />
      <Stat
        label={s.analysis.summaryPoor}
        value={String(summary.poorConnectionCalls)}
        hint={s.analysis.summaryPoorHint}
      />
    </Stack>
  )
}

function DistributionBar({ summary }: { summary: LeadVoiceCallsSummary }): React.ReactElement {
  const dispatch = useAppDispatch()
  const activeStatus = useAppSelector((state) => state.leadVoiceCalls.filters.status)
  const statuses = LEAD_VOICE_STATUS_ORDER.filter((status) => countOf(summary, status) > 0)
  const toggleStatus = (status: LeadVoiceCallStatus) => {
    dispatch(setLeadVoiceCallsFiltersAct({ status: activeStatus === status ? "" : status, page: 0 }))
    void dispatch(fetchLeadVoiceCallsThunk())
  }
  return (
    <Box sx={{ mt: 2.5 }}>
      <Typography variant="caption" color="text.secondary" id="lead-voice-distribution-title">
        {s.distributionTitle}
      </Typography>
      <Stack
        direction="row"
        role="group"
        aria-labelledby="lead-voice-distribution-title"
        spacing={0.25}
        sx={{ mt: 0.75, height: 28, borderRadius: 1, overflow: "hidden" }}
      >
        {statuses.map((status) => {
          const count = countOf(summary, status)
          const percent = (count / summary.totalCalls) * PERCENT
          const { Icon } = LEAD_VOICE_STATUS_VISUAL[status]
          const isDimmed = activeStatus !== "" && activeStatus !== status
          return (
            <Tooltip key={status} title={`${s.status[status]}: ${count}`}>
              <ButtonBase
                aria-pressed={activeStatus === status}
                aria-label={`${s.status[status]}: ${count}`}
                onClick={() => toggleStatus(status)}
                sx={{
                  flexGrow: Math.max(percent, MIN_SEGMENT_PERCENT),
                  flexBasis: 0,
                  minWidth: 6,
                  bgcolor: resolveStatusColor(status),
                  color: "common.white",
                  opacity: isDimmed ? 0.3 : 1,
                  transition: "opacity 200ms, filter 150ms",
                  "&:hover": { filter: "brightness(1.08)" },
                  "&.Mui-focusVisible": { outline: "2px solid", outlineColor: "text.primary", outlineOffset: -2 },
                }}
              >
                {percent >= 9 ? <Icon sx={{ fontSize: 16 }} /> : null}
              </ButtonBase>
            </Tooltip>
          )
        })}
      </Stack>
      <Stack direction="row" flexWrap="wrap" useFlexGap spacing={2} sx={{ mt: 1 }}>
        {statuses.map((status) => {
          const count = countOf(summary, status)
          return (
            <Stack key={status} direction="row" spacing={0.75} alignItems="center">
              <Box aria-hidden sx={{ width: 10, height: 10, borderRadius: "2px", bgcolor: resolveStatusColor(status) }} />
              <Typography variant="caption" color="text.secondary">
                {s.status[status]}
              </Typography>
              <Typography variant="caption" fontWeight={700} sx={{ fontVariantNumeric: "tabular-nums" }}>
                {count}
              </Typography>
            </Stack>
          )
        })}
      </Stack>
    </Box>
  )
}

/** KPI strip + clickable outcome distribution; refetches when the date range or search filters change. */
export default function LeadVoiceCallsSummaryCP(): React.ReactElement {
  const dispatch = useAppDispatch()
  const summary = useAppSelector((state) => state.leadVoiceCalls.summary)
  const loading = useAppSelector((state) => state.leadVoiceCalls.summaryLoading)
  const error = useAppSelector((state) => state.leadVoiceCalls.summaryError)
  useEffect(() => {
    void dispatch(fetchLeadVoiceCallsSummaryThunk())
  }, [dispatch])
  const booked = summary ? countOf(summary, "booked") : 0
  const bookedPercent = summary && summary.totalCalls > 0 ? Math.round((booked / summary.totalCalls) * PERCENT) : 0
  const perLead = summary && summary.uniqueLeads > 0 ? (summary.totalCalls / summary.uniqueLeads).toFixed(1) : "0"
  return (
    <Paper variant="outlined" sx={{ p: 2.5, mb: 2 }}>
      {error ? (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={() => void dispatch(fetchLeadVoiceCallsSummaryThunk())}>
              {s.retry}
            </Button>
          }
        >
          {error}
        </Alert>
      ) : null}
      {loading && !summary ? <SummarySkeleton /> : null}
      {summary ? (
        <Box sx={{ opacity: loading ? 0.6 : 1, transition: "opacity 150ms" }}>
          <Stack direction="row" divider={<Divider orientation="vertical" flexItem />} spacing={3} flexWrap="wrap" useFlexGap>
            <Stat label={s.summaryCalls} value={String(summary.totalCalls)} />
            <Stat label={s.summaryLeads} value={String(summary.uniqueLeads)} hint={s.summaryPerLead(perLead)} />
            <Stat
              label={s.summaryAvgDuration}
              value={formatCallDuration(summary.avgDurationSeconds, s.noDuration)}
            />
            <Stat label={s.summaryBooked} value={String(booked)} hint={s.summaryBookedRate(bookedPercent)} />
          </Stack>
          {summary.analyzedCalls > 0 ? <AnalysisKpis summary={summary} /> : null}
          {summary.totalCalls > 0 ? <DistributionBar summary={summary} /> : null}
        </Box>
      ) : null}
    </Paper>
  )
}
