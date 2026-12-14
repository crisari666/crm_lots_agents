import { ChatBubbleOutline } from "@mui/icons-material"
import { Button, Chip, Stack, Tooltip } from "@mui/material"
import { useEffect } from "react"
import { useAppDispatch, useAppSelector } from "../../../app/hooks"
import { leadVoiceCallsStrings } from "../../../i18n/locales/lead-voice-calls.strings"
import {
  fetchVoiceBookingTemplateThunk,
  openVoiceBookingDialogAct,
} from "../slice/lead-voice-booking-template.slice"

const s = leadVoiceCallsStrings.bookingTemplate

/** Header action: opens the booking-confirmation template dialog and shows whether it is configured. */
export default function LeadVoiceBookingTemplateButtonCP() {
  const dispatch = useAppDispatch()
  const hasTemplate = useAppSelector((state) => state.leadVoiceBookingTemplate.saved != null)
  const hasLoaded = useAppSelector((state) => state.leadVoiceBookingTemplate.hasLoaded)
  useEffect(() => {
    void dispatch(fetchVoiceBookingTemplateThunk())
  }, [dispatch])
  return (
    <Stack direction="row" spacing={1} alignItems="center">
      {hasLoaded ? (
        <Chip
          size="small"
          variant="outlined"
          color={hasTemplate ? "success" : "warning"}
          label={hasTemplate ? s.statusReady : s.statusMissing}
        />
      ) : null}
      <Tooltip title={s.buttonTooltip}>
        <Button
          variant="outlined"
          size="small"
          startIcon={<ChatBubbleOutline fontSize="small" />}
          onClick={() => dispatch(openVoiceBookingDialogAct())}
        >
          {s.button}
        </Button>
      </Tooltip>
    </Stack>
  )
}
