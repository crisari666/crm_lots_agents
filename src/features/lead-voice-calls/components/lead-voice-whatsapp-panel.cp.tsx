import React, { useCallback, useEffect, useRef, useState } from "react"
import { Alert, Box, Button, Skeleton, Typography } from "@mui/material"
import { ChatBubbleOutline } from "@mui/icons-material"
import { useAppSelector } from "../../../app/hooks"
import { leadVoiceCallsStrings as s } from "../../../i18n/locales/lead-voice-calls.strings"
import { listLeadConversationMessages } from "../../lead-conversations/services/lead-conversations.http"
import LeadConversationMessageBubbleCP from "../../lead-conversations/components/lead-conversation-message-bubble.cp"
import type { LeadConversationMessage } from "../../lead-conversations/types/lead-conversations.types"

const VOICE_TRANSCRIPT_KIND = "voice_transcript"

const SKELETON_BUBBLES = [
  { width: "65%", align: "flex-end" },
  { width: "40%", align: "flex-start" },
  { width: "70%", align: "flex-end" },
  { width: "35%", align: "flex-start" },
] as const

type Props = {
  readonly sessionId: string
}

function MessagesSkeleton(): React.ReactElement {
  return (
    <Box sx={{ p: 2 }} aria-hidden>
      {SKELETON_BUBBLES.map((bubble, index) => (
        <Box key={index} sx={{ display: "flex", justifyContent: bubble.align, mb: 1.5 }}>
          <Skeleton variant="rounded" height={56} width={bubble.width} />
        </Box>
      ))}
    </Box>
  )
}

function isWhatsappMessage(message: LeadConversationMessage): boolean {
  return message.kind !== VOICE_TRANSCRIPT_KIND
}

/** Read-only WhatsApp thread for the lead session (excludes voice transcript lines). */
export default function LeadVoiceWhatsappPanelCP({ sessionId }: Props): React.ReactElement {
  const reloadNonce = useAppSelector((state) => state.leadVoiceCalls.whatsappReloadNonce)
  const [messages, setMessages] = useState<LeadConversationMessage[]>([])
  const [nextBefore, setNextBefore] = useState<string | undefined>()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const bottomRef = useRef<HTMLDivElement>(null)
  const latestMessageId = messages[messages.length - 1]?.id
  const loadPage = useCallback(
    async (before?: string) => {
      setLoading(true)
      setError(null)
      try {
        const page = await listLeadConversationMessages(sessionId, before)
        const whatsappItems = page.items.filter(isWhatsappMessage)
        setMessages((previous) => (before ? [...whatsappItems, ...previous] : whatsappItems))
        setNextBefore(page.nextBefore)
      } catch {
        setError(s.whatsappLoadError)
      } finally {
        setLoading(false)
      }
    },
    [sessionId],
  )
  useEffect(() => {
    setMessages([])
    setNextBefore(undefined)
    void loadPage()
  }, [loadPage, reloadNonce])
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: "end" })
  }, [latestMessageId])
  if (loading && messages.length === 0) return <MessagesSkeleton />
  if (error && messages.length === 0) {
    return (
      <Alert
        severity="error"
        sx={{ m: 2 }}
        action={
          <Button color="inherit" size="small" onClick={() => void loadPage()}>
            {s.retry}
          </Button>
        }
      >
        {error}
      </Alert>
    )
  }
  if (messages.length === 0) {
    return (
      <Box sx={{ py: 8, textAlign: "center", color: "text.secondary", px: 2 }}>
        <ChatBubbleOutline sx={{ fontSize: 36, color: "text.disabled" }} />
        <Typography variant="body2" fontWeight={600} sx={{ mt: 1 }}>
          {s.whatsappEmptyTitle}
        </Typography>
        <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.5 }}>
          {s.whatsappEmptyHint}
        </Typography>
      </Box>
    )
  }
  return (
    <Box sx={{ p: 2 }}>
      {nextBefore ? (
        <Box sx={{ textAlign: "center", mb: 2 }}>
          <Button size="small" disabled={loading} onClick={() => void loadPage(nextBefore)}>
            {s.whatsappLoadOlder}
          </Button>
        </Box>
      ) : null}
      {messages.map((message) => (
        <LeadConversationMessageBubbleCP key={message.id} message={message} />
      ))}
      <div ref={bottomRef} />
    </Box>
  )
}
