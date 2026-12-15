import React from "react"
import { Alert, Box, Button, IconButton, Skeleton, Stack, Typography } from "@mui/material"
import { Close } from "@mui/icons-material"
import moment from "moment"
import ProjectChipsCP from "../../../app/components/project-chips.cp"
import { useAppDispatch, useAppSelector } from "../../../app/hooks"
import { leadVoiceCallsStrings as s } from "../../../i18n/locales/lead-voice-calls.strings"
import { formatCallDuration } from "../business-logic/format-call-duration"
import {
  fetchLeadVoiceCallDetailThunk,
  selectLeadVoiceCallAct,
} from "../slice/lead-voice-calls.slice"
import type { LeadVoiceCallItem } from "../types/lead-voice-calls.types"
import LeadVoiceCallStatusChipCP from "./lead-voice-call-status-chip.cp"
import LeadVoiceCallTimelineCP from "./lead-voice-call-timeline.cp"

type MetaProps = { call: LeadVoiceCallItem }

function MetaItem({ label, value }: { label: string; value: string }): React.ReactElement {
  return (
    <Box sx={{ minWidth: 0 }}>
      <Typography variant="caption" color="text.secondary" component="dt">
        {label}
      </Typography>
      <Typography variant="body2" fontWeight={600} component="dd" sx={{ m: 0, fontVariantNumeric: "tabular-nums" }} noWrap>
        {value}
      </Typography>
    </Box>
  )
}

function CallMeta({ call }: MetaProps): React.ReactElement {
  return (
    <Box
      component="dl"
      sx={{ m: 0, display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 1.5 }}
    >
      <MetaItem label={s.metaStarted} value={moment(call.startedAt).format("DD MMM YYYY · HH:mm")} />
      <MetaItem label={s.metaDuration} value={formatCallDuration(call.durationSeconds, s.noDuration)} />
      <MetaItem label={s.metaFrom} value={call.fromNumber ?? s.metaNone} />
      <MetaItem label={s.metaAdvisor} value={call.advisorName ?? s.metaNone} />
      {call.scheduledAt ? (
        <MetaItem label={s.metaScheduled} value={moment(call.scheduledAt).format("ddd DD MMM · HH:mm")} />
      ) : null}
    </Box>
  )
}

function HeaderSkeleton(): React.ReactElement {
  return (
    <Box aria-label={s.detailLoadingLabel} sx={{ px: 2.5, py: 2 }}>
      <Skeleton width="30%" />
      <Skeleton variant="text" height={36} width="60%" />
      <Skeleton width="45%" />
      <Skeleton variant="rounded" height={88} sx={{ mt: 2 }} />
    </Box>
  )
}

/** Identity, outcome, key facts and event timeline of the selected call. */
export default function LeadVoiceCallDrawerHeaderCP({ callId }: { callId: string }): React.ReactElement {
  const dispatch = useAppDispatch()
  const detail = useAppSelector((state) => state.leadVoiceCalls.detail)
  const error = useAppSelector((state) => state.leadVoiceCalls.detailError)
  const listItem = useAppSelector((state) => state.leadVoiceCalls.calls.find((row) => row.callId === callId))
  const call = detail?.call ?? listItem
  if (!call && error) {
    return (
      <Alert
        severity="error"
        sx={{ m: 2 }}
        action={
          <Button color="inherit" size="small" onClick={() => void dispatch(fetchLeadVoiceCallDetailThunk(callId))}>
            {s.retry}
          </Button>
        }
      >
        {error}
      </Alert>
    )
  }
  if (!call) return <HeaderSkeleton />
  return (
    <Box sx={{ px: 2.5, pt: 2, pb: 2 }}>
      <Stack direction="row" alignItems="flex-start" justifyContent="space-between" spacing={1}>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="overline" color="text.secondary">
            {s.drawerTitle} · {s.attemptLabel(call.attempt)}
          </Typography>
          <Typography variant="h6" fontWeight={700} noWrap>
            {call.customerName || call.phone || "—"}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {call.phone}
          </Typography>
        </Box>
        <IconButton aria-label={s.close} onClick={() => dispatch(selectLeadVoiceCallAct(null))}>
          <Close />
        </IconButton>
      </Stack>
      <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap sx={{ mt: 1.5 }}>
        <LeadVoiceCallStatusChipCP status={call.status} />
        <ProjectChipsCP projectTitle={call.projectTitle} emptyLabel={s.noProject} />
        <Typography variant="caption" color="text.secondary">
          {s.trigger[call.trigger]}
        </Typography>
      </Stack>
      {call.failureReason && (call.status === "failed" || call.failureReason === "poor_connection") ? (
        <Alert severity="warning" sx={{ mt: 1.5 }}>
          {s.failureReason[call.failureReason]}
        </Alert>
      ) : null}
      <Box sx={{ mt: 2 }}>
        <CallMeta call={call} />
      </Box>
      <Typography variant="subtitle2" fontWeight={700} sx={{ mt: 2.5, mb: 1.25 }}>
        {s.timelineTitle}
      </Typography>
      <LeadVoiceCallTimelineCP events={call.events} startedAt={call.startedAt} />
    </Box>
  )
}
