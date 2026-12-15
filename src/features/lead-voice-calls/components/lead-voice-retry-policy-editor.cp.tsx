import { AddCircleOutline } from "@mui/icons-material"
import { Alert, Box, Button, Chip, Divider, FormControlLabel, Stack, Switch, TextField, Typography } from "@mui/material"
import { useAppDispatch, useAppSelector } from "../../../app/hooks"
import { leadVoiceCallsStrings } from "../../../i18n/locales/lead-voice-calls.strings"
import {
  RETRY_MAX_DELAYS,
  RETRY_PRESET_ROUNDS,
  RETRY_PRESET_SINGLE,
  countTotalCalls,
  formatMinutesSpan,
  isWindowValid,
  sumDelaysMinutes,
} from "../business-logic/lead-voice-retry-policy.logic"
import {
  addVoiceRetryDelayAct,
  setVoiceRetryDelaysAct,
  setVoiceRetryFallbackAct,
  setVoiceRetryWindowAct,
} from "../slice/lead-voice-retry-policy.slice"
import LeadVoiceRetryDelayRowCP from "./lead-voice-retry-delay-row.cp"

const s = leadVoiceCallsStrings.retryPolicy
const MAX_HOUR = 24

function Presets() {
  const dispatch = useAppDispatch()
  return (
    <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
      <Typography variant="caption" color="text.secondary">
        {s.presetsTitle}
      </Typography>
      <Chip size="small" clickable label={s.presetRounds} onClick={() => dispatch(setVoiceRetryDelaysAct(RETRY_PRESET_ROUNDS))} />
      <Chip size="small" clickable label={s.presetSingle} onClick={() => dispatch(setVoiceRetryDelaysAct(RETRY_PRESET_SINGLE))} />
      <Chip size="small" clickable label={s.presetNone} onClick={() => dispatch(setVoiceRetryDelaysAct([]))} />
    </Stack>
  )
}

function DelaysList() {
  const dispatch = useAppDispatch()
  const delays = useAppSelector((state) => state.leadVoiceRetryPolicy.draft?.retryDelaysMinutes ?? [])
  return (
    <Stack spacing={1.25}>
      <Typography variant="body2" color="text.secondary">
        {s.firstCall}
      </Typography>
      {delays.map((minutes, index) => (
        <LeadVoiceRetryDelayRowCP key={index} index={index} minutes={minutes} />
      ))}
      <Box>
        <Button
          size="small"
          startIcon={<AddCircleOutline fontSize="small" />}
          disabled={delays.length >= RETRY_MAX_DELAYS}
          onClick={() => dispatch(addVoiceRetryDelayAct())}
        >
          {delays.length >= RETRY_MAX_DELAYS ? s.maxReached(RETRY_MAX_DELAYS) : s.addRetry}
        </Button>
      </Box>
    </Stack>
  )
}

function Summary() {
  const delays = useAppSelector((state) => state.leadVoiceRetryPolicy.draft?.retryDelaysMinutes ?? [])
  return (
    <Alert severity="info" role="status" icon={false}>
      {s.summary(countTotalCalls(delays), formatMinutesSpan(sumDelaysMinutes(delays)))}
    </Alert>
  )
}

function WindowFields() {
  const dispatch = useAppDispatch()
  const policy = useAppSelector((state) => state.leadVoiceRetryPolicy.draft)
  if (policy == null) return null
  const isValid = isWindowValid(policy)
  const toHour = (raw: string): number => Math.min(MAX_HOUR, Math.max(0, Math.round(Number(raw))))
  return (
    <Stack spacing={1}>
      <Typography variant="subtitle2">{s.windowTitle}</Typography>
      <Stack direction="row" spacing={1.5}>
        <TextField
          size="small"
          type="number"
          label={s.windowStartLabel}
          value={policy.windowStartHour}
          error={!isValid}
          inputProps={{ min: 0, max: 23, step: 1 }}
          onChange={(event) => dispatch(setVoiceRetryWindowAct({ windowStartHour: toHour(event.target.value) }))}
          sx={{ width: 140 }}
        />
        <TextField
          size="small"
          type="number"
          label={s.windowEndLabel}
          value={policy.windowEndHour}
          error={!isValid}
          inputProps={{ min: 1, max: 24, step: 1 }}
          onChange={(event) => dispatch(setVoiceRetryWindowAct({ windowEndHour: toHour(event.target.value) }))}
          sx={{ width: 140 }}
        />
      </Stack>
      <Typography variant="caption" color={isValid ? "text.secondary" : "error"}>
        {isValid ? s.windowHelper : s.windowInvalid}
      </Typography>
    </Stack>
  )
}

function FallbackToggle() {
  const dispatch = useAppDispatch()
  const isEnabled = useAppSelector((state) => state.leadVoiceRetryPolicy.draft?.fallbackToAgent ?? true)
  return (
    <Stack spacing={0.25}>
      <FormControlLabel
        control={
          <Switch checked={isEnabled} onChange={(event) => dispatch(setVoiceRetryFallbackAct(event.target.checked))} />
        }
        label={s.fallbackLabel}
      />
      <Typography variant="caption" color="text.secondary" sx={{ pl: 6 }}>
        {isEnabled ? s.fallbackOnHint : s.fallbackOffHint}
      </Typography>
    </Stack>
  )
}

/** Retry ladder, calling window and WhatsApp fallback of the AI voice agent. */
export default function LeadVoiceRetryPolicyEditorCP() {
  return (
    <Stack spacing={2}>
      <Typography variant="subtitle2">{s.retriesTitle}</Typography>
      <Presets />
      <DelaysList />
      <Summary />
      <FallbackToggle />
      <Divider />
      <WindowFields />
    </Stack>
  )
}
