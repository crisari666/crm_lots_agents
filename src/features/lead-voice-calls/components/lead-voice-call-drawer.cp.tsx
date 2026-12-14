import React, { useState } from "react"
import { Box, Divider, Drawer, Tab, Tabs } from "@mui/material"
import { useAppDispatch, useAppSelector } from "../../../app/hooks"
import { leadVoiceCallsStrings as s } from "../../../i18n/locales/lead-voice-calls.strings"
import { openLeadVoiceCallThunk, selectLeadVoiceCallAct } from "../slice/lead-voice-calls.slice"
import LeadVoiceCallAttemptsListCP from "./lead-voice-call-attempts-list.cp"
import LeadVoiceCallDrawerHeaderCP from "./lead-voice-call-drawer-header.cp"
import LeadVoiceCallTranscriptCP from "./lead-voice-call-transcript.cp"

const DRAWER_WIDTH = 480

type TabId = "transcript" | "attempts"

function DrawerBody({ callId }: { callId: string }): React.ReactElement {
  const dispatch = useAppDispatch()
  const attempts = useAppSelector((state) => state.leadVoiceCalls.detail?.attempts ?? [])
  const [tab, setTab] = useState<TabId>("transcript")
  const hasOtherAttempts = attempts.length > 1
  const activeTab: TabId = hasOtherAttempts ? tab : "transcript"
  return (
    <>
      <Box sx={{ overflowY: "auto", flexShrink: 0, maxHeight: "55%" }}>
        <LeadVoiceCallDrawerHeaderCP callId={callId} />
      </Box>
      <Divider />
      <Tabs value={activeTab} onChange={(_, next: TabId) => setTab(next)} variant="fullWidth" aria-label={s.drawerTitle}>
        <Tab value="transcript" label={s.tabTranscript} />
        {hasOtherAttempts ? <Tab value="attempts" label={s.tabAttempts(attempts.length)} /> : null}
      </Tabs>
      <Divider />
      <Box sx={{ flex: 1, overflowY: "auto", bgcolor: "grey.50" }}>
        {activeTab === "transcript" ? (
          <LeadVoiceCallTranscriptCP callId={callId} />
        ) : (
          <LeadVoiceCallAttemptsListCP
            attempts={attempts}
            currentCallId={callId}
            onOpenCall={(nextId) => {
              void dispatch(openLeadVoiceCallThunk(nextId))
              setTab("transcript")
            }}
          />
        )}
      </Box>
    </>
  )
}

/** Right-side audit panel: outcome, timeline, transcript and the lead's other attempts. */
export default function LeadVoiceCallDrawerCP(): React.ReactElement {
  const dispatch = useAppDispatch()
  const callId = useAppSelector((state) => state.leadVoiceCalls.selectedCallId)
  return (
    <Drawer
      anchor="right"
      open={callId !== null}
      onClose={() => dispatch(selectLeadVoiceCallAct(null))}
      PaperProps={{ sx: { width: { xs: "100%", sm: DRAWER_WIDTH }, display: "flex", flexDirection: "column" } }}
    >
      {callId ? <DrawerBody key={callId} callId={callId} /> : null}
    </Drawer>
  )
}
