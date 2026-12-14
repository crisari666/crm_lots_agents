import React, { useState } from "react"
import {
  Box,
  Chip,
  Collapse,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material"
import { KeyboardArrowDown, KeyboardArrowRight } from "@mui/icons-material"
import moment from "moment"
import ProjectChipsCP from "../../../app/components/project-chips.cp"
import { useAppDispatch, useAppSelector } from "../../../app/hooks"
import { leadVoiceCallsStrings as s } from "../../../i18n/locales/lead-voice-calls.strings"
import { formatCallDuration } from "../business-logic/format-call-duration"
import { openLeadVoiceCallThunk } from "../slice/lead-voice-calls.slice"
import type { LeadVoiceCallLeadGroup } from "../types/lead-voice-calls.types"
import LeadVoiceAttemptLadderCP from "./lead-voice-attempt-ladder.cp"
import LeadVoiceCallStatusChipCP from "./lead-voice-call-status-chip.cp"
import { LeadVoiceCallsEmptyRow, LeadVoiceCallsLoadingRows } from "./lead-voice-calls-table-states.cp"

const COLUMN_COUNT = 7

type Props = {
  readonly hasActiveFilters: boolean
  readonly onClearFilters: () => void
}

type GroupRowProps = {
  group: LeadVoiceCallLeadGroup
  isOpen: boolean
  onToggle: () => void
  onOpenCall: (callId: string) => void
  selectedCallId: string | null
}

function ExpandedAttempts({ group, onOpenCall, selectedCallId }: Omit<GroupRowProps, "isOpen" | "onToggle">): React.ReactElement {
  return (
    <Box sx={{ py: 1, pl: { xs: 0, md: 6 } }}>
      <Table size="small" aria-label={s.attemptsCount(group.attemptCount)}>
        <TableBody>
          {[...group.attempts].reverse().map((attempt) => (
            <TableRow
              key={attempt.callId}
              hover
              selected={attempt.callId === selectedCallId}
              tabIndex={0}
              aria-label={s.openCall}
              onClick={() => onOpenCall(attempt.callId)}
              onKeyDown={(event) => {
                if (event.key === "Enter") onOpenCall(attempt.callId)
              }}
              sx={{ cursor: "pointer", "&:last-child td": { borderBottom: 0 } }}
            >
              <TableCell sx={{ width: 90, fontVariantNumeric: "tabular-nums" }}>{s.attemptLabel(attempt.attempt)}</TableCell>
              <TableCell sx={{ fontVariantNumeric: "tabular-nums" }}>
                {moment(attempt.startedAt).format("DD MMM · HH:mm")}
              </TableCell>
              <TableCell>
                <LeadVoiceCallStatusChipCP status={attempt.status} />
              </TableCell>
              <TableCell>
                <Typography variant="caption" color="text.secondary">
                  {s.trigger[attempt.trigger]}
                </Typography>
              </TableCell>
              <TableCell align="right" sx={{ fontVariantNumeric: "tabular-nums" }}>
                {formatCallDuration(attempt.durationSeconds, s.noDuration)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Box>
  )
}

function GroupRows({ group, isOpen, onToggle, onOpenCall, selectedCallId }: GroupRowProps): React.ReactElement {
  const showBookedHint = group.isBooked && group.latestStatus !== "booked"
  return (
    <>
      <TableRow hover onClick={onToggle} sx={{ cursor: "pointer", "& > td": { borderBottom: isOpen ? 0 : undefined } }}>
        <TableCell padding="checkbox">
          <IconButton
            size="small"
            aria-expanded={isOpen}
            aria-label={isOpen ? s.collapseLead : s.expandLead}
            onClick={(event) => {
              event.stopPropagation()
              onToggle()
            }}
          >
            {isOpen ? <KeyboardArrowDown /> : <KeyboardArrowRight />}
          </IconButton>
        </TableCell>
        <TableCell>
          <Typography variant="body2" fontWeight={600}>
            {group.customerName || group.phone || "—"}
          </Typography>
          {group.customerName ? (
            <Typography variant="caption" color="text.secondary">
              {group.phone}
            </Typography>
          ) : null}
        </TableCell>
        <TableCell>
          <ProjectChipsCP projectTitle={group.projectTitle} emptyLabel={s.noProject} />
        </TableCell>
        <TableCell>
          <LeadVoiceAttemptLadderCP
            attempts={group.attempts}
            selectedCallId={selectedCallId}
            onOpenCall={onOpenCall}
          />
        </TableCell>
        <TableCell>
          <Box sx={{ display: "flex", gap: 0.75, flexWrap: "wrap" }}>
            <LeadVoiceCallStatusChipCP status={group.latestStatus} />
            {showBookedHint ? <Chip size="small" variant="outlined" color="success" label={s.status.booked} /> : null}
          </Box>
        </TableCell>
        <TableCell>
          <Typography variant="body2" sx={{ fontVariantNumeric: "tabular-nums" }}>
            {moment(group.lastCallAt).format("DD MMM · HH:mm")}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {moment(group.lastCallAt).fromNow()}
          </Typography>
        </TableCell>
        <TableCell align="right" sx={{ fontVariantNumeric: "tabular-nums" }}>
          {formatCallDuration(group.totalDurationSeconds, s.noDuration)}
        </TableCell>
      </TableRow>
      <TableRow>
        <TableCell colSpan={COLUMN_COUNT} sx={{ py: 0, borderBottom: isOpen ? undefined : 0 }}>
          <Collapse in={isOpen} timeout={200} unmountOnExit>
            <ExpandedAttempts group={group} onOpenCall={onOpenCall} selectedCallId={selectedCallId} />
          </Collapse>
        </TableCell>
      </TableRow>
    </>
  )
}

/** One row per lead: the attempt ladder summarises the history, expanding lists each call. */
export default function LeadVoiceCallsLeadTableCP({ hasActiveFilters, onClearFilters }: Props): React.ReactElement {
  const dispatch = useAppDispatch()
  const groups = useAppSelector((state) => state.leadVoiceCalls.groups)
  const loading = useAppSelector((state) => state.leadVoiceCalls.loading)
  const error = useAppSelector((state) => state.leadVoiceCalls.error)
  const selectedCallId = useAppSelector((state) => state.leadVoiceCalls.selectedCallId)
  const [openSessionIds, setOpenSessionIds] = useState<ReadonlySet<string>>(new Set())
  const toggle = (sessionId: string) =>
    setOpenSessionIds((previous) => {
      const next = new Set(previous)
      if (next.has(sessionId)) next.delete(sessionId)
      else next.add(sessionId)
      return next
    })
  const openCall = (callId: string) => void dispatch(openLeadVoiceCallThunk(callId))
  return (
    <TableContainer sx={{ overflowX: "auto", opacity: loading && groups.length > 0 ? 0.6 : 1, transition: "opacity 150ms" }}>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell padding="checkbox" />
            <TableCell>{s.colLead}</TableCell>
            <TableCell>{s.colProject}</TableCell>
            <TableCell>{s.colAttempts}</TableCell>
            <TableCell>{s.colResult}</TableCell>
            <TableCell>{s.colLatest}</TableCell>
            <TableCell align="right">{s.colTotalTime}</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {loading && groups.length === 0 ? <LeadVoiceCallsLoadingRows columnCount={COLUMN_COUNT} /> : null}
          {!loading && groups.length === 0 && !error ? (
            <LeadVoiceCallsEmptyRow
              columnCount={COLUMN_COUNT}
              hasActiveFilters={hasActiveFilters}
              onClearFilters={onClearFilters}
            />
          ) : null}
          {groups.map((group) => (
            <GroupRows
              key={group.sessionId}
              group={group}
              isOpen={openSessionIds.has(group.sessionId)}
              onToggle={() => toggle(group.sessionId)}
              onOpenCall={openCall}
              selectedCallId={selectedCallId}
            />
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  )
}
