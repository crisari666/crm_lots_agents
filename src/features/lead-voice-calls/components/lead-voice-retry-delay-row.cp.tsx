import { DeleteOutline } from "@mui/icons-material"
import { IconButton, MenuItem, Stack, TextField, Typography } from "@mui/material"
import { useState } from "react"
import { useAppDispatch } from "../../../app/hooks"
import { leadVoiceCallsStrings } from "../../../i18n/locales/lead-voice-calls.strings"
import { isDelayValid } from "../business-logic/lead-voice-retry-policy.logic"
import {
  removeVoiceRetryDelayAct,
  setVoiceRetryDelayAct,
  sortVoiceRetryDelaysAct,
} from "../slice/lead-voice-retry-policy.slice"

const s = leadVoiceCallsStrings.retryPolicy
const MINUTES_PER_HOUR = 60

type Unit = "minutes" | "hours"

type Props = {
  readonly index: number
  readonly minutes: number
}

function pickUnit(minutes: number): Unit {
  return minutes >= MINUTES_PER_HOUR && minutes % MINUTES_PER_HOUR === 0 ? "hours" : "minutes"
}

/** One retry: "Llamada N · después de [value] [unit]". Keeps the delay in minutes in Redux. */
export default function LeadVoiceRetryDelayRowCP({ index, minutes }: Props) {
  const dispatch = useAppDispatch()
  const [selectedUnit, setUnit] = useState<Unit>(() => pickUnit(minutes))
  // After the list is re-sorted this row may hold another delay: never show "0.1 hours".
  const unit: Unit = selectedUnit === "hours" && minutes % MINUTES_PER_HOUR !== 0 ? "minutes" : selectedUnit
  const factor = unit === "hours" ? MINUTES_PER_HOUR : 1
  const displayValue = Number.isFinite(minutes) ? minutes / factor : ""
  return (
    <Stack direction="row" spacing={1} alignItems="center">
      <Typography variant="body2" sx={{ minWidth: { xs: 110, sm: 170 } }}>
        {s.retryRow(index + 2)}
      </Typography>
      <TextField
        size="small"
        type="number"
        label={s.valueLabel}
        value={displayValue}
        error={!isDelayValid(minutes)}
        inputProps={{ min: 1, step: 1, "aria-label": `${s.retryRow(index + 2)} ${s.valueLabel}` }}
        onChange={(event) =>
          dispatch(setVoiceRetryDelayAct({ index, minutes: Math.round(Number(event.target.value) * factor) }))
        }
        onBlur={() => dispatch(sortVoiceRetryDelaysAct())}
        sx={{ width: 120 }}
      />
      <TextField
        select
        size="small"
        label={s.unitLabel}
        value={unit}
        onChange={(event) => {
          const nextUnit = event.target.value as Unit
          setUnit(nextUnit)
        }}
        sx={{ width: 120 }}
      >
        <MenuItem value="minutes">{s.unitMinutes}</MenuItem>
        <MenuItem value="hours">{s.unitHours}</MenuItem>
      </TextField>
      <IconButton aria-label={s.removeRetry} onClick={() => dispatch(removeVoiceRetryDelayAct(index))}>
        <DeleteOutline fontSize="small" />
      </IconButton>
    </Stack>
  )
}
