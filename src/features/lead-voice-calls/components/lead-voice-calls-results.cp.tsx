import React, { useEffect } from "react"
import { Alert, Box, Button, Paper, TablePagination, Typography } from "@mui/material"
import { useAppDispatch, useAppSelector } from "../../../app/hooks"
import { leadVoiceCallsStrings as s } from "../../../i18n/locales/lead-voice-calls.strings"
import {
  fetchLeadVoiceCallsThunk,
  refreshLeadVoiceCallsThunk,
  setLeadVoiceCallsFiltersAct,
} from "../slice/lead-voice-calls.slice"
import LeadVoiceCallsFlatTableCP from "./lead-voice-calls-flat-table.cp"
import LeadVoiceCallsLeadTableCP from "./lead-voice-calls-lead-table.cp"

const ROWS_PER_PAGE_OPTIONS = [10, 20, 50]

/** Table container for the active view (calls / by lead) with count, error and pagination. */
export default function LeadVoiceCallsResultsCP(): React.ReactElement {
  const dispatch = useAppDispatch()
  const view = useAppSelector((state) => state.leadVoiceCalls.filters.view)
  const page = useAppSelector((state) => state.leadVoiceCalls.filters.page)
  const limit = useAppSelector((state) => state.leadVoiceCalls.filters.limit)
  const hasActiveFilters = useAppSelector((state) => {
    const { status, trigger, interest, connection, search, projectId } = state.leadVoiceCalls.filters
    return Boolean(status || trigger || interest || connection || search.trim() || projectId)
  })
  const total = useAppSelector((state) => state.leadVoiceCalls.total)
  const error = useAppSelector((state) => state.leadVoiceCalls.error)
  useEffect(() => {
    void dispatch(fetchLeadVoiceCallsThunk())
  }, [dispatch])
  const clearFilters = () => {
    dispatch(setLeadVoiceCallsFiltersAct({
        status: "",
        trigger: "",
        interest: "",
        connection: "",
        search: "",
        projectId: "",
        page: 0,
      }))
    void dispatch(refreshLeadVoiceCallsThunk())
  }
  return (
    <Paper variant="outlined">
      {error ? (
        <Alert
          severity="error"
          sx={{ m: 2 }}
          action={
            <Button color="inherit" size="small" onClick={() => void dispatch(fetchLeadVoiceCallsThunk())}>
              {s.retry}
            </Button>
          }
        >
          {error}
        </Alert>
      ) : null}
      <Box sx={{ px: 2, pt: 2 }}>
        <Typography variant="caption" color="text.secondary">
          {view === "leads" ? s.leadResultCount(total) : s.resultCount(total)}
        </Typography>
      </Box>
      {view === "leads" ? (
        <LeadVoiceCallsLeadTableCP hasActiveFilters={hasActiveFilters} onClearFilters={clearFilters} />
      ) : (
        <LeadVoiceCallsFlatTableCP hasActiveFilters={hasActiveFilters} onClearFilters={clearFilters} />
      )}
      <TablePagination
        component="div"
        count={total}
        page={page}
        rowsPerPage={limit}
        rowsPerPageOptions={ROWS_PER_PAGE_OPTIONS}
        onPageChange={(_, nextPage) => {
          dispatch(setLeadVoiceCallsFiltersAct({ page: nextPage }))
          void dispatch(fetchLeadVoiceCallsThunk())
        }}
        onRowsPerPageChange={(event) => {
          dispatch(setLeadVoiceCallsFiltersAct({ limit: Number(event.target.value) as 10 | 20 | 50, page: 0 }))
          void dispatch(fetchLeadVoiceCallsThunk())
        }}
      />
    </Paper>
  )
}
