import { useState } from "react"
import { Button } from "@mui/material"
import { SummarizeOutlined as SummarizeIcon } from "@mui/icons-material"
import { useAppDispatch, useAppSelector } from "../../../app/hooks"
import { leadsStrings as s } from "../../../i18n/locales/leads.strings"
import CustomerMarketingResumeDialogCP from "../../customer-v2/components/customer-marketing-resume-dialog.cp"
import {
  fetchLeadsMarketingResumeThunk,
  type LeadsMarketingResumeParams,
} from "../../customer-v2/redux/customer-marketing-resume.slice"
import type { LeadsFilters } from "../slice/leads.slice"

function toLeadsResumeParams(filters: LeadsFilters): LeadsMarketingResumeParams {
  return {
    ...(filters.lifecycleStatus ? { lifecycleStatus: filters.lifecycleStatus } : {}),
    ...(filters.source ? { source: filters.source } : {}),
    ...(filters.formId.trim() ? { formId: filters.formId.trim() } : {}),
    ...(filters.search.trim() ? { search: filters.search.trim() } : {}),
    ...(filters.from ? { from: filters.from } : {}),
    ...(filters.to ? { to: filters.to } : {}),
    ...(filters.projectId.trim() ? { projectId: filters.projectId.trim() } : {}),
  }
}

/** Opens the filter marketing resume for every lead matching the inbox filters. */
export default function LeadsMarketingResumeButtonCP() {
  const dispatch = useAppDispatch()
  const filters = useAppSelector((state) => state.leads.filters)
  const [open, setOpen] = useState(false)
  const handleOpen = (): void => {
    setOpen(true)
    void dispatch(fetchLeadsMarketingResumeThunk(toLeadsResumeParams(filters)))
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
