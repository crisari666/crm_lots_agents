import React from "react"
import { Alert, Box, Button, Skeleton, Stack, Typography } from "@mui/material"
import { ChatBubbleOutline, SmartToyOutlined } from "@mui/icons-material"
import { useAppDispatch, useAppSelector } from "../../../app/hooks"
import { leadVoiceCallsStrings as s } from "../../../i18n/locales/lead-voice-calls.strings"
import { fetchLeadVoiceCallTranscriptThunk } from "../slice/lead-voice-calls.slice"
import type { LeadVoiceCallTranscriptLine } from "../types/lead-voice-calls.types"

const SKELETON_LINES = [
  { width: "60%", align: "flex-end" },
  { width: "40%", align: "flex-start" },
  { width: "66%", align: "flex-end" },
  { width: "34%", align: "flex-start" },
] as const

function TranscriptSkeleton(): React.ReactElement {
  return (
    <Box sx={{ p: 2 }} aria-hidden>
      {SKELETON_LINES.map((line, index) => (
        <Box key={index} sx={{ display: "flex", justifyContent: line.align, mb: 1.5 }}>
          <Skeleton variant="rounded" height={44} width={line.width} />
        </Box>
      ))}
    </Box>
  )
}

function TranscriptLine({ line }: { line: LeadVoiceCallTranscriptLine }): React.ReactElement {
  const isAgent = line.direction === "outbound"
  return (
    <Box sx={{ display: "flex", justifyContent: isAgent ? "flex-end" : "flex-start", mb: 1.25 }}>
      <Box
        sx={{
          maxWidth: "85%",
          px: 1.5,
          py: 1,
          borderRadius: 2,
          borderBottomRightRadius: isAgent ? 4 : undefined,
          borderBottomLeftRadius: isAgent ? undefined : 4,
          bgcolor: isAgent ? "primary.main" : "grey.100",
          color: isAgent ? "primary.contrastText" : "text.primary",
        }}
      >
        <Stack direction="row" spacing={0.5} alignItems="center" sx={{ opacity: 0.75, mb: 0.25 }}>
          {isAgent ? <SmartToyOutlined sx={{ fontSize: 14 }} /> : null}
          <Typography variant="caption" fontWeight={600}>
            {isAgent ? s.transcriptAgent : s.transcriptLead}
          </Typography>
        </Stack>
        <Typography variant="body2" sx={{ whiteSpace: "pre-line", overflowWrap: "anywhere" }}>
          {line.body}
        </Typography>
      </Box>
    </Box>
  )
}

/** Transcript of the selected call with loading, error and "no transcript" states. */
export default function LeadVoiceCallTranscriptCP({ callId }: { callId: string }): React.ReactElement {
  const dispatch = useAppDispatch()
  const transcript = useAppSelector((state) => state.leadVoiceCalls.transcript)
  const loading = useAppSelector((state) => state.leadVoiceCalls.transcriptLoading)
  const error = useAppSelector((state) => state.leadVoiceCalls.transcriptError)
  if (loading && transcript.length === 0) return <TranscriptSkeleton />
  if (error && transcript.length === 0) {
    return (
      <Alert
        severity="error"
        sx={{ m: 2 }}
        action={
          <Button color="inherit" size="small" onClick={() => void dispatch(fetchLeadVoiceCallTranscriptThunk(callId))}>
            {s.retry}
          </Button>
        }
      >
        {error}
      </Alert>
    )
  }
  if (transcript.length === 0) {
    return (
      <Box sx={{ py: 6, px: 3, textAlign: "center", color: "text.secondary" }}>
        <ChatBubbleOutline sx={{ fontSize: 36, color: "text.disabled" }} />
        <Typography variant="subtitle2" sx={{ mt: 1 }}>
          {s.transcriptEmptyTitle}
        </Typography>
        <Typography variant="body2" sx={{ mt: 0.5 }}>
          {s.transcriptEmptyHint}
        </Typography>
      </Box>
    )
  }
  return (
    <Box sx={{ p: 2 }}>
      {transcript.map((line) => (
        <TranscriptLine key={line.id} line={line} />
      ))}
    </Box>
  )
}
