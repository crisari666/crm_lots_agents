import { useState } from "react"
import { Button } from "@mui/material"
import { SummarizeOutlined as SummarizeIcon } from "@mui/icons-material"
import { useAppDispatch, useAppSelector } from "../../../app/hooks"
import { leadsStrings as s } from "../../../i18n/locales/leads.strings"
import CustomerMarketingResumeDialogCP from "../../customer-v2/components/customer-marketing-resume-dialog.cp"
import {
  fetchLeadVoiceCallsMarketingResumeThunk,
  type LeadVoiceCallsMarketingResumeParams,
} from "../../customer-v2/redux/customer-marketing-resume.slice"
import type { LeadVoiceCallsFilters } from "../slice/lead-voice-calls.slice"

function toVoiceResumeParams(
  filters: LeadVoiceCallsFilters
): LeadVoiceCallsMarketingResumeParams {
  return {
    from: filters.dateFrom,
    to: filters.dateTo,
    ...(filters.status ? { status: filters.status } : {}),
    ...(filters.trigger ? { trigger: filters.trigger } : {}),
    ...(filters.interest ? { interest: filters.interest } : {}),
    ...(filters.connection ? { connection: filters.connection } : {}),
    ...(filters.search.trim() ? { search: filters.search.trim() } : {}),
    ...(filters.projectId.trim() ? { projectId: filters.projectId.trim() } : {}),
  }
}

/** Opens the filter marketing resume for every lead matching the voice-call audit filters. */
export default function LeadVoiceCallsMarketingResumeButtonCP() {
  const dispatch = useAppDispatch()
  const filters = useAppSelector((state) => state.leadVoiceCalls.filters)
  const [open, setOpen] = useState(false)
  const handleOpen = (): void => {
    setOpen(true)
    void dispatch(fetchLeadVoiceCallsMarketingResumeThunk(toVoiceResumeParams(filters)))
  }
  return (
    <>
      <Button
        variant="outlined"
        startIcon={<SummarizeIcon />}
        onClick={handleOpen}
        sx={{ cursor: "pointer", flexShrink: 0 }}
      >
        {s.marketingResumeOpen}
      </Button>
      <CustomerMarketingResumeDialogCP
        open={open}
        cohort="leads"
        onClose={() => setOpen(false)}
      />
    </>
  )
}
