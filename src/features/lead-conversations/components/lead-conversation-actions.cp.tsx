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

type Props = {
  readonly sessionId: string
  /** When false, always show restart (leads inbox drawer). Default keeps voice sessions on start-voice. */
  readonly showStartVoice?: boolean
  readonly onDeleted?: () => void
  readonly onRestarted?: (notice: string) => void
}

function resolveRestartNotice(payload: {
  sent?: boolean
  reason?: string
}): string {
  if (payload.reason === "v2_waits_for_customer") return s.restartV2Waits
  return payload.sent ? s.restartSent : s.restartNotSent
}

/** Restart / delete / voice dial buttons of the drawer footer, each behind a confirmation dialog. */
export default function LeadConversationActionsCP({
  sessionId,
  showStartVoice = true,
  onDeleted,
  onRestarted,
}: Props): React.ReactElement {
  const dispatch = useAppDispatch()
  const isRunning = useAppSelector((state) => state.leadConversations.isActionRunning)
  const actionError = useAppSelector((state) => state.leadConversations.actionError)
  const item = useAppSelector((state) =>
    state.leadConversations.items.find((row) => row.sessionId === sessionId)
  )
  const [pendingAction, setPendingAction] = useState<PendingAction>(null)
  const isVoiceSession = showStartVoice && item?.flowVersion === "voice"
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
    if (result.meta.requestStatus !== "fulfilled") return
    setPendingAction(null)
    if (pendingAction === "delete") {
      onDeleted?.()
      return
    }
    if (pendingAction === "restart") {
      const payload = result.payload as { sent?: boolean; reason?: string }
      onRestarted?.(resolveRestartNotice(payload))
    }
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
