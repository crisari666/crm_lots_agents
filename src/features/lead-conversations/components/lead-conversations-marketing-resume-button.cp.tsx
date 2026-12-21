import { useState } from "react"
import { Button } from "@mui/material"
import { SummarizeOutlined as SummarizeIcon } from "@mui/icons-material"
import { useAppDispatch, useAppSelector } from "../../../app/hooks"
import { leadsStrings as s } from "../../../i18n/locales/leads.strings"
import CustomerMarketingResumeDialogCP from "../../customer-v2/components/customer-marketing-resume-dialog.cp"
import {
  fetchLeadConversationsMarketingResumeThunk,
  type LeadConversationsMarketingResumeParams,
} from "../../customer-v2/redux/customer-marketing-resume.slice"
import type { LeadConversationsState } from "../slice/lead-conversations.slice"

function toConversationResumeParams(
  filters: LeadConversationsState["filters"]
): LeadConversationsMarketingResumeParams {
  return {
    ...(filters.status ? { status: filters.status } : {}),
    ...(filters.step ? { step: filters.step } : {}),
    ...(filters.flow ? { flow: filters.flow } : {}),
    ...(filters.search.trim() ? { search: filters.search.trim() } : {}),
    ...(filters.projectId.trim() ? { projectId: filters.projectId.trim() } : {}),
  }
}

/** Opens the filter marketing resume for every lead matching the conversation list filters. */
export default function LeadConversationsMarketingResumeButtonCP() {
  const dispatch = useAppDispatch()
  const filters = useAppSelector((state) => state.leadConversations.filters)
  const [open, setOpen] = useState(false)
  const handleOpen = (): void => {
    setOpen(true)
    void dispatch(fetchLeadConversationsMarketingResumeThunk(toConversationResumeParams(filters)))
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
