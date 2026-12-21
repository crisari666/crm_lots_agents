import React from "react"
import { Box, Chip, IconButton, Stack, Tooltip, Typography } from "@mui/material"
import { HistoryOutlined, PersonAddAlt1, PhoneInTalk } from "@mui/icons-material"
import { useAppDispatch } from "../../../app/hooks"
import { openLeadJourneyThunk } from "../lead-journey/slice/lead-journey.slice"
import type UserInterface from "../../../app/models/user-interface"
import { leadsStrings as s } from "../../../i18n/locales/leads.strings"
import { canConvertLead } from "../business-logic/can-convert-lead"
import {
  hasDialableLeadPhone,
  isLeadVoiceCallBlocked,
} from "../business-logic/can-start-lead-voice-call"
import type { LeadListItem } from "../types/leads.types"
import LeadsAssigneeCellCP from "./leads-assignee-cell.cp"
import LeadsSourceChipCP from "./leads-source-chip.cp"

type Props = {
  lead: LeadListItem
  users: UserInterface[]
  converting: boolean
  calling: boolean
  onConvert: () => void
  onStartVoiceCall: () => void
}

/**
 * Compact lead audit strip above CustomerDetailDialog tabs when opened from the leads inbox.
 */
export default function LeadsDetailStripCP({
  lead,
  users,
  converting,
  calling,
  onConvert,
  onStartVoiceCall,
}: Props): React.ReactElement {
  const dispatch = useAppDispatch()
  const canDial = hasDialableLeadPhone(lead)
  const voiceBlocked = isLeadVoiceCallBlocked(lead)
  return (
    <Box
      sx={{
        mb: 2,
        p: 1.5,
        borderRadius: 1,
        bgcolor: "action.hover",
        border: 1,
        borderColor: "divider",
      }}
    >
      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={1.5}
        alignItems={{ sm: "center" }}
        justifyContent="space-between"
      >
        <Box>
          <Typography variant="caption" color="text.secondary" fontWeight={600}>
            {s.leadStripTitle}
          </Typography>
          <Stack direction="row" flexWrap="wrap" alignItems="center" spacing={0.5} sx={{ mt: 0.5 }}>
            <Chip
              size="small"
              label={lead.isPromoted ? s.lifecycleCustomer : s.lifecycleLead}
              color={lead.isPromoted ? "success" : "warning"}
            />
            {lead.leadSources.map((source) => (
              <LeadsSourceChipCP key={source} source={source} />
            ))}
            {lead.metaFormName?.trim() ? (
              <Chip size="small" variant="outlined" label={lead.metaFormName.trim()} />
            ) : null}
            <LeadsAssigneeCellCP lead={lead} users={users} />
          </Stack>
        </Box>
        <Stack direction="row" spacing={0.25} alignItems="center">
          <Tooltip title={s.journeyOpen}>
            <IconButton
              size="small"
              aria-label={s.journeyOpen}
              onClick={() =>
                void dispatch(
                  openLeadJourneyThunk({
                    customerId: lead.id,
                    sessionId: lead.leadSession?.sessionId,
                  })
                )
              }
              sx={{ cursor: "pointer" }}
            >
              <HistoryOutlined fontSize="small" />
            </IconButton>
          </Tooltip>
          {canDial ? (
            <Tooltip title={voiceBlocked ? s.startVoiceBlocked : s.startVoiceAction}>
              <span>
                <IconButton
                  size="small"
                  color="success"
                  aria-label={s.startVoiceAction}
                  disabled={calling || voiceBlocked}
                  onClick={onStartVoiceCall}
                  sx={{ cursor: "pointer" }}
                >
                  <PhoneInTalk fontSize="small" />
                </IconButton>
              </span>
            </Tooltip>
          ) : null}
          {canConvertLead(lead) ? (
            <Tooltip title={s.convert}>
              <span>
                <IconButton
                  size="small"
                  color="primary"
                  aria-label={s.convert}
                  disabled={converting}
                  onClick={onConvert}
                  sx={{ cursor: "pointer" }}
                >
                  <PersonAddAlt1 fontSize="small" />
                </IconButton>
              </span>
            </Tooltip>
          ) : null}
        </Stack>
      </Stack>
    </Box>
  )
}
