import { ReplayOutlined } from "@mui/icons-material"
import { Button, Chip, Stack, Tooltip } from "@mui/material"
import { useEffect } from "react"
import { useAppDispatch, useAppSelector } from "../../../app/hooks"
import { leadVoiceCallsStrings } from "../../../i18n/locales/lead-voice-calls.strings"
import { countTotalCalls } from "../business-logic/lead-voice-retry-policy.logic"
import { fetchVoiceRetryPolicyThunk, openVoiceRetryDialogAct } from "../slice/lead-voice-retry-policy.slice"

const s = leadVoiceCallsStrings.retryPolicy

/** Header action: opens the retry strategy dialog and shows the configured total of calls. */
export default function LeadVoiceRetryPolicyButtonCP() {
  const dispatch = useAppDispatch()
  const totalCalls = useAppSelector((state) =>
    state.leadVoiceRetryPolicy.saved == null ? null : countTotalCalls(state.leadVoiceRetryPolicy.saved.retryDelaysMinutes),
  )
  useEffect(() => {
    void dispatch(fetchVoiceRetryPolicyThunk())
  }, [dispatch])
  return (
    <Stack direction="row" spacing={1} alignItems="center">
      {totalCalls != null ? <Chip size="small" variant="outlined" label={s.summaryChip(totalCalls)} /> : null}
      <Tooltip title={s.buttonTooltip}>
        <Button
          variant="outlined"
          size="small"
          startIcon={<ReplayOutlined fontSize="small" />}
          onClick={() => dispatch(openVoiceRetryDialogAct())}
        >
          {s.button}
        </Button>
      </Tooltip>
    </Stack>
  )
}
