import React from "react"
import {
  Box,
  Button,
  Chip,
  MenuItem,
  Paper,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material"
import { FormatListBulletedOutlined, PeopleAltOutlined, Search as SearchIcon } from "@mui/icons-material"
import moment from "moment"
import AppDateRangeSelector from "../../../app/components/app-date-range-selector"
import { useAppDispatch, useAppSelector } from "../../../app/hooks"
import { leadVoiceCallsStrings as s } from "../../../i18n/locales/lead-voice-calls.strings"
import ProjectFilterAutocompleteCP from "../../project/components/project-filter-autocomplete.cp"
import {
  LEAD_VOICE_CONNECTION_QUALITIES,
  LEAD_VOICE_INTEREST_LEVELS,
} from "../business-logic/lead-voice-analysis-visuals"
import { LEAD_VOICE_STATUS_ORDER } from "../business-logic/lead-voice-call-visuals"
import {
  refreshLeadVoiceCallsThunk,
  setLeadVoiceCallsFiltersAct,
  type LeadVoiceCallsFilters,
} from "../slice/lead-voice-calls.slice"
import type {
  LeadVoiceCallStatus,
  LeadVoiceCallTrigger,
  LeadVoiceCallsView,
  LeadVoiceConnectionQuality,
  LeadVoiceInterestLevel,
} from "../types/lead-voice-calls.types"

const QUICK_RANGES = [
  { id: "today", label: s.rangeToday, days: 1 },
  { id: "7", label: s.range7, days: 7 },
  { id: "30", label: s.range30, days: 30 },
] as const

const TRIGGER_OPTIONS: readonly LeadVoiceCallTrigger[] = ["auto", "manual", "retry"]

function toDayRange(start: Date, end: Date): Pick<LeadVoiceCallsFilters, "dateFrom" | "dateTo"> {
  return {
    dateFrom: moment(start).startOf("day").toISOString(),
    dateTo: moment(end).endOf("day").toISOString(),
  }
}

function isQuickRangeActive(filters: LeadVoiceCallsFilters, days: number): boolean {
  const expectedFrom = moment().subtract(days - 1, "days").startOf("day")
  return moment(filters.dateFrom).isSame(expectedFrom, "day") && moment(filters.dateTo).isSame(moment(), "day")
}

export default function LeadVoiceCallsFiltersCP(): React.ReactElement {
  const dispatch = useAppDispatch()
  const filters = useAppSelector((state) => state.leadVoiceCalls.filters)
  const loading = useAppSelector((state) => state.leadVoiceCalls.loading)
  const applyFilters = (patch: Partial<LeadVoiceCallsFilters>) => {
    dispatch(setLeadVoiceCallsFiltersAct({ ...patch, page: 0 }))
    void dispatch(refreshLeadVoiceCallsThunk())
  }
  const onSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    applyFilters({})
  }
  const onChangeView = (_: unknown, view: LeadVoiceCallsView | null) => {
    if (view) applyFilters({ view })
  }
  return (
    <Paper component="form" onSubmit={onSubmit} variant="outlined" sx={{ p: 2, mb: 2 }}>
      <Stack spacing={2}>
        <Stack direction={{ xs: "column", md: "row" }} spacing={2} alignItems={{ md: "center" }}>
          <Box sx={{ minWidth: { md: 300 } }}>
            <Typography variant="caption" color="text.secondary" component="label" htmlFor="lead-voice-calls-range">
              {s.rangeLabel}
            </Typography>
            <AppDateRangeSelector
              id="lead-voice-calls-range"
              dateStart={new Date(filters.dateFrom)}
              dateEnd={new Date(filters.dateTo)}
              onChange={({ dateStart, dateEnd }) => applyFilters(toDayRange(dateStart, dateEnd))}
            />
          </Box>
          <Stack direction="row" spacing={0.75} role="group" aria-label={s.rangeLabel}>
            {QUICK_RANGES.map((range) => (
              <Chip
                key={range.id}
                size="small"
                label={range.label}
                clickable
                color={isQuickRangeActive(filters, range.days) ? "primary" : "default"}
                variant={isQuickRangeActive(filters, range.days) ? "filled" : "outlined"}
                onClick={() =>
                  applyFilters({
                    dateFrom: moment().subtract(range.days - 1, "days").startOf("day").toISOString(),
                    dateTo: moment().endOf("day").toISOString(),
                  })
                }
              />
            ))}
          </Stack>
          <Box sx={{ flex: 1 }} />
          <ToggleButtonGroup
            exclusive
            size="small"
            value={filters.view}
            onChange={onChangeView}
            aria-label={s.viewLabel}
          >
            <ToggleButton value="calls" aria-label={s.viewCalls} sx={{ gap: 0.75, px: 1.5 }}>
              <FormatListBulletedOutlined fontSize="small" />
              {s.viewCalls}
            </ToggleButton>
            <ToggleButton value="leads" aria-label={s.viewLeads} sx={{ gap: 0.75, px: 1.5 }}>
              <PeopleAltOutlined fontSize="small" />
              {s.viewLeads}
            </ToggleButton>
          </ToggleButtonGroup>
        </Stack>
        <Stack direction={{ xs: "column", md: "row" }} spacing={2} alignItems={{ md: "center" }}>
          <TextField
            size="small"
            label={s.searchLabel}
            value={filters.search}
            onChange={(event) => dispatch(setLeadVoiceCallsFiltersAct({ search: event.target.value }))}
            sx={{ flex: 1, minWidth: 240 }}
          />
          <ProjectFilterAutocompleteCP
            value={filters.projectId}
            onChange={(projectId) => applyFilters({ projectId })}
            label={s.projectLabel}
            sx={{ minWidth: 200 }}
          />
          <TextField
            select
            size="small"
            label={s.statusLabel}
            value={filters.status}
            onChange={(event) => applyFilters({ status: event.target.value as LeadVoiceCallStatus | "" })}
            sx={{ minWidth: 180 }}
          >
            <MenuItem value="">{s.allOption}</MenuItem>
            {LEAD_VOICE_STATUS_ORDER.map((status) => (
              <MenuItem key={status} value={status}>
                {s.status[status]}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            size="small"
            label={s.triggerLabel}
            value={filters.trigger}
            onChange={(event) => applyFilters({ trigger: event.target.value as LeadVoiceCallTrigger | "" })}
            sx={{ minWidth: 140 }}
          >
            <MenuItem value="">{s.allOption}</MenuItem>
            {TRIGGER_OPTIONS.map((trigger) => (
              <MenuItem key={trigger} value={trigger}>
                {s.trigger[trigger]}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            size="small"
            label={s.analysis.filterInterest}
            value={filters.interest}
            onChange={(event) => applyFilters({ interest: event.target.value as LeadVoiceInterestLevel | "" })}
            sx={{ minWidth: 150 }}
          >
            <MenuItem value="">{s.allOption}</MenuItem>
            {LEAD_VOICE_INTEREST_LEVELS.map((level) => (
              <MenuItem key={level} value={level}>
                {s.analysis.interestLevel[level]}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            size="small"
            label={s.analysis.filterConnection}
            value={filters.connection}
            onChange={(event) => applyFilters({ connection: event.target.value as LeadVoiceConnectionQuality | "" })}
            sx={{ minWidth: 150 }}
          >
            <MenuItem value="">{s.allOption}</MenuItem>
            {LEAD_VOICE_CONNECTION_QUALITIES.map((quality) => (
              <MenuItem key={quality} value={quality}>
                {s.analysis.connection[quality]}
              </MenuItem>
            ))}
          </TextField>
          <Button type="submit" variant="contained" startIcon={<SearchIcon />} disabled={loading}>
            {s.searchButton}
          </Button>
        </Stack>
      </Stack>
    </Paper>
  )
}
