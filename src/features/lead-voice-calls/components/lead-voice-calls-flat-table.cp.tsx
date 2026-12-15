import React from "react"
import {
  Box,
  IconButton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from "@mui/material"
import { AutoModeOutlined, ReplayOutlined, TouchAppOutlined } from "@mui/icons-material"
import WhatsAppIcon from "@mui/icons-material/WhatsApp"
import moment from "moment"
import ProjectChipsCP from "../../../app/components/project-chips.cp"
import { useAppDispatch, useAppSelector } from "../../../app/hooks"
import { leadVoiceCallsStrings as s } from "../../../i18n/locales/lead-voice-calls.strings"
import { formatCallDuration } from "../business-logic/format-call-duration"
import { openLeadVoiceCallThunk, openLeadVoiceWhatsappThunk } from "../slice/lead-voice-calls.slice"
import type { LeadVoiceCallItem } from "../types/lead-voice-calls.types"
import LeadVoiceCallStatusChipCP from "./lead-voice-call-status-chip.cp"
import LeadVoiceInterestChipCP from "./lead-voice-interest-chip.cp"
import { LeadVoiceCallsEmptyRow, LeadVoiceCallsLoadingRows } from "./lead-voice-calls-table-states.cp"

const COLUMN_COUNT = 8
const TRIGGER_ICONS = { auto: AutoModeOutlined, manual: TouchAppOutlined, retry: ReplayOutlined } as const

type Props = {
  readonly hasActiveFilters: boolean
  readonly onClearFilters: () => void
}

function WhenCell({ item }: { item: LeadVoiceCallItem }): React.ReactElement {
  return (
    <Tooltip title={moment(item.startedAt).format("LLLL")} enterDelay={500}>
      <Box>
        <Typography variant="body2" fontWeight={600} sx={{ fontVariantNumeric: "tabular-nums" }}>
          {moment(item.startedAt).format("DD MMM · HH:mm")}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {moment(item.startedAt).fromNow()}
        </Typography>
      </Box>
    </Tooltip>
  )
}

function AttemptCell({ item }: { item: LeadVoiceCallItem }): React.ReactElement {
  const TriggerIcon = TRIGGER_ICONS[item.trigger]
  return (
    <Tooltip title={s.triggerHint[item.trigger]}>
      <Stack direction="row" spacing={0.75} alignItems="center">
        <Typography variant="body2" sx={{ fontVariantNumeric: "tabular-nums" }}>
          #{item.attempt}
        </Typography>
        <TriggerIcon sx={{ fontSize: 16, color: "text.secondary" }} aria-label={s.trigger[item.trigger]} />
      </Stack>
    </Tooltip>
  )
}

function InterestCell({ item }: { item: LeadVoiceCallItem }): React.ReactElement {
  const { analysis } = item
  const isPoorConnection = analysis !== undefined && analysis.connection !== "good"
  return (
    <Stack spacing={0.25} alignItems="flex-start">
      <LeadVoiceInterestChipCP level={analysis?.interestLevel} score={analysis?.interestScore} />
      {analysis && isPoorConnection ? (
        <Typography variant="caption" color="error.main">
          {s.analysis.connectionShort[analysis.connection]}
        </Typography>
      ) : null}
      {analysis && analysis.projectQuestionCount > 0 ? (
        <Typography variant="caption" color="text.secondary">
          {s.analysis.questionsCount(analysis.projectQuestionCount)}
        </Typography>
      ) : null}
    </Stack>
  )
}

/** Flat audit table: one row per call attempt. */
export default function LeadVoiceCallsFlatTableCP({ hasActiveFilters, onClearFilters }: Props): React.ReactElement {
  const dispatch = useAppDispatch()
  const calls = useAppSelector((state) => state.leadVoiceCalls.calls)
  const loading = useAppSelector((state) => state.leadVoiceCalls.loading)
  const error = useAppSelector((state) => state.leadVoiceCalls.error)
  const selectedCallId = useAppSelector((state) => state.leadVoiceCalls.selectedCallId)
  const openCall = (callId: string) => void dispatch(openLeadVoiceCallThunk(callId))
  const openWhatsapp = (callId: string) => void dispatch(openLeadVoiceWhatsappThunk(callId))
  return (
    <TableContainer sx={{ overflowX: "auto" }}>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>{s.colWhen}</TableCell>
            <TableCell>{s.colLead}</TableCell>
            <TableCell>{s.colProject}</TableCell>
            <TableCell>{s.colAttempt}</TableCell>
            <TableCell>{s.colResult}</TableCell>
            <TableCell align="right">{s.colDuration}</TableCell>
            <TableCell>{s.analysis.columnInterest}</TableCell>
            <TableCell align="right">{s.analysis.columnFlow}</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {loading && calls.length === 0 ? <LeadVoiceCallsLoadingRows columnCount={COLUMN_COUNT} /> : null}
          {!loading && calls.length === 0 && !error ? (
            <LeadVoiceCallsEmptyRow
              columnCount={COLUMN_COUNT}
              hasActiveFilters={hasActiveFilters}
              onClearFilters={onClearFilters}
            />
          ) : null}
          {calls.map((item) => (
            <TableRow
              key={item.callId}
              hover
              selected={item.callId === selectedCallId}
              tabIndex={0}
              aria-label={s.openCall}
              onClick={() => openCall(item.callId)}
              onKeyDown={(event) => {
                if (event.key === "Enter") openCall(item.callId)
              }}
              sx={{ cursor: "pointer", opacity: loading ? 0.6 : 1, transition: "opacity 150ms" }}
            >
              <TableCell>
                <WhenCell item={item} />
              </TableCell>
              <TableCell>
                <Stack direction="row" spacing={0.5} alignItems="flex-start" justifyContent="space-between">
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="body2" fontWeight={600}>
                      {item.customerName || item.phone || "—"}
                    </Typography>
                    {item.customerName ? (
                      <Typography variant="caption" color="text.secondary">
                        {item.phone}
                      </Typography>
                    ) : null}
                  </Box>
                  {item.hasWhatsappConversation ? (
                    <Tooltip title={s.openWhatsapp}>
                      <IconButton
                        size="small"
                        aria-label={s.openWhatsapp}
                        onClick={(event) => {
                          event.stopPropagation()
                          openWhatsapp(item.callId)
                        }}
                        sx={{ color: "success.main", mt: -0.25 }}
                      >
                        <WhatsAppIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  ) : null}
                </Stack>
              </TableCell>
              <TableCell>
                <ProjectChipsCP projectTitle={item.projectTitle} emptyLabel={s.noProject} />
              </TableCell>
              <TableCell>
                <AttemptCell item={item} />
              </TableCell>
              <TableCell>
                <LeadVoiceCallStatusChipCP status={item.status} />
              </TableCell>
              <TableCell align="right" sx={{ fontVariantNumeric: "tabular-nums" }}>
                {formatCallDuration(item.durationSeconds, s.noDuration)}
              </TableCell>
              <TableCell>
                <InterestCell item={item} />
              </TableCell>
              <TableCell align="right" sx={{ fontVariantNumeric: "tabular-nums" }}>
                {item.analysis ? `${item.analysis.flowScore}%` : s.analysis.noAnalysis}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  )
}
