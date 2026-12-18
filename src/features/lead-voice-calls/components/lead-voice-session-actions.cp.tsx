import React from "react"
import { Box } from "@mui/material"
import { useAppDispatch } from "../../../app/hooks"
import { leadConversationsStrings as conversationStrings } from "../../../i18n/locales/lead-conversations.strings"
import LeadConversationActionsCP from "../../lead-conversations/components/lead-conversation-actions.cp"
import { fetchLeadsThunk, setLeadsNoticeAct } from "../../leads/slice/leads.slice"
import {
  bumpLeadVoiceWhatsappReloadAct,
  selectLeadVoiceCallAct,
} from "../slice/lead-voice-calls.slice"

/** Restart / delete footer when the shared drawer is opened from the leads inbox. */
export default function LeadVoiceSessionActionsCP({ sessionId }: { sessionId: string }): React.ReactElement {
  const dispatch = useAppDispatch()
  return (
    <Box sx={{ p: 2 }}>
      <LeadConversationActionsCP
        sessionId={sessionId}
        showStartVoice={false}
        onDeleted={() => {
          dispatch(selectLeadVoiceCallAct(null))
          dispatch(setLeadsNoticeAct(conversationStrings.deleted))
          void dispatch(fetchLeadsThunk())
        }}
        onRestarted={(notice) => {
          dispatch(bumpLeadVoiceWhatsappReloadAct())
          dispatch(setLeadsNoticeAct(notice))
          void dispatch(fetchLeadsThunk())
        }}
      />
    </Box>
  )
}
