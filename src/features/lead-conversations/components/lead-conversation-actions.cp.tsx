import React, { useState } from "react"
import { Button, Stack, Tooltip } from "@mui/material"
import { DeleteOutline, PhoneInTalk, RestartAlt } from "@mui/icons-material"
import { useAppDispatch, useAppSelector } from "../../../app/hooks"
import { leadConversationsStrings as s } from "../../../i18n/locales/lead-conversations.strings"
import {
  deleteLeadConversationThunk,
  restartLeadConversationThunk,
  startLeadVoiceCallThunk,
} from "../slice/lead-conversations.slice"
import type { LeadVoiceCallStatus } from "../types/lead-conversations.types"
import LeadConversationConfirmDialogCP from "./lead-conversation-confirm-dialog.cp"

type PendingAction = "restart" | "delete" | "startVoice" | null

/** Only a live dial attempt blocks; stale in_progress can redial (backend TTL). */
const VOICE_CALL_BLOCKED: ReadonlySet<LeadVoiceCallStatus> = new Set(["dialing"])

/** Restart / delete / voice dial buttons of the drawer footer, each behind a confirmation dialog. */
export default function LeadConversationActionsCP({ sessionId }: { sessionId: string }): React.ReactElement {
  const dispatch = useAppDispatch()
  const isRunning = useAppSelector((state) => state.leadConversations.isActionRunning)
  const actionError = useAppSelector((state) => state.leadConversations.actionError)
  const item = useAppSelector((state) =>
    state.leadConversations.items.find((row) => row.sessionId === sessionId)
  )
  const [pendingAction, setPendingAction] = useState<PendingAction>(null)
  const isVoiceSession = item?.flowVersion === "voice"
  const voiceStatus = item?.voiceCallStatus
  const isVoiceBlocked =
    voiceStatus != null && VOICE_CALL_BLOCKED.has(voiceStatus)
  const runPendingAction = async () => {
    const result =
      pendingAction === "delete"
        ? await dispatch(deleteLeadConversationThunk(sessionId))
        : pendingAction === "startVoice"
          ? await dispatch(startLeadVoiceCallThunk(sessionId))
          : await dispatch(restartLeadConversationThunk(sessionId))
    if (result.meta.requestStatus === "fulfilled") setPendingAction(null)
  }
  const isDelete = pendingAction === "delete"
  const isStartVoice = pendingAction === "startVoice"
  return (
    <>
      <Stack direction="row" spacing={1.5} justifyContent="space-between" flexWrap="wrap" useFlexGap>
        {isVoiceSession ? (
          <Tooltip title={isVoiceBlocked ? s.startVoiceBlocked : ""}>
            <span>
              <Button
                variant="contained"
                color="success"
                startIcon={<PhoneInTalk />}
                onClick={() => setPendingAction("startVoice")}
                disabled={isRunning || isVoiceBlocked}
              >
                {s.startVoiceAction}
              </Button>
            </span>
          </Tooltip>
        ) : (
          <Button
            variant="contained"
            startIcon={<RestartAlt />}
            onClick={() => setPendingAction("restart")}
            disabled={isRunning}
          >
            {s.restartAction}
          </Button>
        )}
        <Button
          color="error"
          startIcon={<DeleteOutline />}
          onClick={() => setPendingAction("delete")}
          disabled={isRunning}
        >
          {s.deleteAction}
        </Button>
      </Stack>
      <LeadConversationConfirmDialogCP
        open={pendingAction !== null}
        title={
          isDelete ? s.deleteTitle : isStartVoice ? s.startVoiceTitle : s.restartTitle
        }
        body={isDelete ? s.deleteBody : isStartVoice ? s.startVoiceBody : s.restartBody}
        confirmLabel={
          isDelete ? s.deleteConfirm : isStartVoice ? s.startVoiceConfirm : s.restartConfirm
        }
        isDestructive={isDelete}
        isRunning={isRunning}
        errorText={actionError}
        onClose={() => setPendingAction(null)}
        onConfirm={() => void runPendingAction()}
      />
    </>
  )
}
