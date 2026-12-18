import React from "react"
import { Alert, Box, Button, IconButton, Skeleton, Stack, Typography } from "@mui/material"
import { Close } from "@mui/icons-material"
import { useAppDispatch, useAppSelector } from "../../../app/hooks"
import { leadVoiceCallsStrings as s } from "../../../i18n/locales/lead-voice-calls.strings"
import { openLeadVoiceSessionThunk, selectLeadVoiceCallAct } from "../slice/lead-voice-calls.slice"

function HeaderSkeleton(): React.ReactElement {
  return (
    <Box aria-label={s.sessionDrawerLoading} sx={{ px: 2.5, py: 2 }}>
      <Skeleton width="30%" />
      <Skeleton variant="text" height={36} width="60%" />
      <Skeleton width="45%" />
    </Box>
  )
}

/** Identity header when the drawer is opened from a session that has no voice call yet. */
export default function LeadVoiceSessionDrawerHeaderCP({ sessionId }: { sessionId: string }): React.ReactElement {
  const dispatch = useAppDispatch()
  const lookup = useAppSelector((state) => state.leadVoiceCalls.sessionLookup)
  const loading = useAppSelector((state) => state.leadVoiceCalls.sessionLookupLoading)
  const error = useAppSelector((state) => state.leadVoiceCalls.sessionLookupError)
  if (error && !lookup) {
    return (
      <Alert
        severity="error"
        sx={{ m: 2 }}
        action={
          <Button
            color="inherit"
            size="small"
            onClick={() => void dispatch(openLeadVoiceSessionThunk({ sessionId, channel: "whatsapp" }))}
          >
            {s.retry}
          </Button>
        }
      >
        {error}
      </Alert>
    )
  }
  if (loading && !lookup) return <HeaderSkeleton />
  return (
    <Box sx={{ px: 2.5, pt: 2, pb: 2 }}>
      <Stack direction="row" alignItems="flex-start" justifyContent="space-between" spacing={1}>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="overline" color="text.secondary">
            {s.sessionDrawerTitle}
          </Typography>
          <Typography variant="h6" fontWeight={700} noWrap>
            {lookup?.customerName || lookup?.phone || "—"}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {lookup?.phone}
          </Typography>
        </Box>
        <IconButton aria-label={s.close} onClick={() => dispatch(selectLeadVoiceCallAct(null))}>
          <Close />
        </IconButton>
      </Stack>
    </Box>
  )
}
