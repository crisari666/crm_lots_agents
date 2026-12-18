import React, { useState } from "react"
import { Box, Divider, Drawer, Tab, Tabs } from "@mui/material"
import { useAppDispatch, useAppSelector } from "../../../app/hooks"
import { leadVoiceCallsStrings as s } from "../../../i18n/locales/lead-voice-calls.strings"
import {
  openLeadVoiceCallThunk,
  selectLeadVoiceCallAct,
  setLeadVoiceDrawerChannelAct,
} from "../slice/lead-voice-calls.slice"
import type { LeadVoiceDrawerChannel } from "../types/lead-voice-calls.types"
import LeadVoiceCallAnalysisCP from "./lead-voice-call-analysis.cp"
import LeadVoiceCallAttemptsListCP from "./lead-voice-call-attempts-list.cp"
import LeadVoiceCallDrawerHeaderCP from "./lead-voice-call-drawer-header.cp"
import LeadVoiceCallTranscriptCP from "./lead-voice-call-transcript.cp"
import LeadVoiceSessionActionsCP from "./lead-voice-session-actions.cp"
import LeadVoiceSessionDrawerHeaderCP from "./lead-voice-session-drawer-header.cp"
import LeadVoiceWhatsappPanelCP from "./lead-voice-whatsapp-panel.cp"

const DRAWER_WIDTH = 480

type VoipTabId = "transcript" | "analysis" | "attempts"

function resolveSessionId(args: {
  callId: string | null
  selectedSessionId: string | null
  detailSessionId?: string
  calls: Array<{ callId: string; sessionId: string }>
  groups: Array<{ sessionId: string; attempts: Array<{ callId: string }> }>
}): string | null {
  if (args.selectedSessionId) return args.selectedSessionId
  if (args.detailSessionId) return args.detailSessionId
  if (!args.callId) return null
  const fromCall = args.calls.find((row) => row.callId === args.callId)
  if (fromCall) return fromCall.sessionId
  for (const group of args.groups) {
    if (group.attempts.some((attempt) => attempt.callId === args.callId)) return group.sessionId
  }
  return null
}

function resolveHasWhatsapp(args: {
  callId: string | null
  openedFromSession: boolean
  detailFlag?: boolean
  channel: LeadVoiceDrawerChannel
  lookupFlag?: boolean
  calls: Array<{ callId: string; hasWhatsappConversation: boolean }>
  groups: Array<{ hasWhatsappConversation: boolean; attempts: Array<{ callId: string }> }>
}): boolean {
  if (args.openedFromSession) return true
  if (args.channel === "whatsapp") return true
  if (args.lookupFlag === true) return true
  if (args.detailFlag === true) return true
  if (!args.callId) return false
  const fromCall = args.calls.find((row) => row.callId === args.callId)
  if (fromCall?.hasWhatsappConversation) return true
  return args.groups.some(
    (group) => group.hasWhatsappConversation && group.attempts.some((attempt) => attempt.callId === args.callId),
  )
}

function VoipBody({ callId }: { callId: string }): React.ReactElement {
  const dispatch = useAppDispatch()
  const attempts = useAppSelector((state) => state.leadVoiceCalls.detail?.attempts ?? [])
  const [tab, setTab] = useState<VoipTabId>("transcript")
  const hasOtherAttempts = attempts.length > 1
  const activeTab: VoipTabId = hasOtherAttempts ? tab : tab === "attempts" ? "transcript" : tab
  return (
    <Box sx={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column" }}>
      <Box sx={{ overflowY: "auto", flexShrink: 0, maxHeight: "55%" }}>
        <LeadVoiceCallDrawerHeaderCP callId={callId} />
      </Box>
      <Divider />
      <Tabs
        value={activeTab}
        onChange={(_, next: VoipTabId) => setTab(next)}
        variant="fullWidth"
        aria-label={s.channelVoip}
      >
        <Tab value="transcript" label={s.tabTranscript} />
        <Tab value="analysis" label={s.analysis.tab} />
        {hasOtherAttempts ? <Tab value="attempts" label={s.tabAttempts(attempts.length)} /> : null}
      </Tabs>
      <Divider />
      <Box sx={{ flex: 1, overflowY: "auto", bgcolor: "grey.50" }}>
        {activeTab === "transcript" ? <LeadVoiceCallTranscriptCP callId={callId} /> : null}
        {activeTab === "analysis" ? <LeadVoiceCallAnalysisCP callId={callId} /> : null}
        {activeTab === "attempts" ? (
          <LeadVoiceCallAttemptsListCP
            attempts={attempts}
            currentCallId={callId}
            onOpenCall={(nextId) => {
              void dispatch(openLeadVoiceCallThunk(nextId))
              setTab("transcript")
            }}
          />
        ) : null}
      </Box>
    </Box>
  )
}

function DrawerBody({ sessionId, callId }: { sessionId: string | null; callId: string | null }): React.ReactElement {
  const dispatch = useAppDispatch()
  const channel = useAppSelector((state) => state.leadVoiceCalls.drawerChannel)
  const openedFromSession = useAppSelector((state) => state.leadVoiceCalls.openedFromSession)
  const sessionLookupLoading = useAppSelector((state) => state.leadVoiceCalls.sessionLookupLoading)
  const sessionLookup = useAppSelector((state) => state.leadVoiceCalls.sessionLookup)
  const detail = useAppSelector((state) => state.leadVoiceCalls.detail)
  const calls = useAppSelector((state) => state.leadVoiceCalls.calls)
  const groups = useAppSelector((state) => state.leadVoiceCalls.groups)
  const resolvedSessionId = resolveSessionId({
    callId,
    selectedSessionId: sessionId,
    detailSessionId: detail?.call.sessionId,
    calls,
    groups,
  })
  const hasVoip = callId !== null
  const showWhatsapp = resolveHasWhatsapp({
    callId,
    openedFromSession,
    detailFlag: detail?.call.hasWhatsappConversation,
    channel,
    lookupFlag: sessionLookup?.hasWhatsappConversation,
    calls,
    groups,
  })
  const waitingForLookup = openedFromSession && sessionLookupLoading && !hasVoip
  const activeChannel: LeadVoiceDrawerChannel =
    !hasVoip || waitingForLookup ? "whatsapp" : showWhatsapp && channel === "whatsapp" ? "whatsapp" : "voip"
  return (
    <>
      {!hasVoip && sessionId ? <LeadVoiceSessionDrawerHeaderCP sessionId={sessionId} /> : null}
      {!hasVoip && sessionId ? <Divider /> : null}
      {hasVoip && showWhatsapp ? (
        <>
          <Tabs
            value={activeChannel}
            onChange={(_, next: LeadVoiceDrawerChannel) => dispatch(setLeadVoiceDrawerChannelAct(next))}
            variant="fullWidth"
            aria-label={s.drawerTitle}
          >
            <Tab value="whatsapp" label={s.channelWhatsapp} />
            <Tab value="voip" label={s.channelVoip} />
          </Tabs>
          <Divider />
        </>
      ) : null}
      <Box sx={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column" }}>
        {activeChannel === "whatsapp" ? (
          resolvedSessionId ? (
            <Box sx={{ flex: 1, overflowY: "auto", bgcolor: "grey.50" }}>
              <LeadVoiceWhatsappPanelCP key={resolvedSessionId} sessionId={resolvedSessionId} />
            </Box>
          ) : (
            <Box sx={{ p: 2, color: "text.secondary" }}>{s.detailLoadingLabel}</Box>
          )
        ) : callId ? (
          <VoipBody callId={callId} />
        ) : (
          <Box sx={{ p: 2, color: "text.secondary" }}>{s.detailLoadingLabel}</Box>
        )}
      </Box>
      {openedFromSession && resolvedSessionId ? (
        <>
          <Divider />
          <LeadVoiceSessionActionsCP sessionId={resolvedSessionId} />
        </>
      ) : null}
    </>
  )
}

/** Right-side audit panel: WhatsApp thread and/or AI VoIP transcript, analysis and attempts. */
export default function LeadVoiceCallDrawerCP(): React.ReactElement {
  const dispatch = useAppDispatch()
  const callId = useAppSelector((state) => state.leadVoiceCalls.selectedCallId)
  const sessionId = useAppSelector((state) => state.leadVoiceCalls.selectedSessionId)
  const isOpen = sessionId !== null || callId !== null
  const bodyKey = sessionId ?? callId
  return (
    <Drawer
      anchor="right"
      open={isOpen}
      onClose={() => dispatch(selectLeadVoiceCallAct(null))}
      PaperProps={{ sx: { width: { xs: "100%", sm: DRAWER_WIDTH }, display: "flex", flexDirection: "column" } }}
    >
      {bodyKey ? <DrawerBody key={bodyKey} sessionId={sessionId} callId={callId} /> : null}
    </Drawer>
  )
}
