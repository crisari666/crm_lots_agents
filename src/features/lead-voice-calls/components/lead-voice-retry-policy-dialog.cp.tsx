import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Skeleton,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material"
import { useAppDispatch, useAppSelector } from "../../../app/hooks"
import { leadVoiceCallsStrings } from "../../../i18n/locales/lead-voice-calls.strings"
import { isRetryPolicyValid } from "../business-logic/lead-voice-retry-policy.logic"
import {
  closeVoiceRetryDialogAct,
  fetchVoiceRetryPolicyThunk,
  saveVoiceRetryPolicyThunk,
} from "../slice/lead-voice-retry-policy.slice"
import LeadVoiceRetryPolicyEditorCP from "./lead-voice-retry-policy-editor.cp"

const s = leadVoiceCallsStrings.retryPolicy

function DialogBody() {
  const dispatch = useAppDispatch()
  const hasDraft = useAppSelector((state) => state.leadVoiceRetryPolicy.draft != null)
  const error = useAppSelector((state) => state.leadVoiceRetryPolicy.error)
  if (hasDraft) return <LeadVoiceRetryPolicyEditorCP />
  if (error != null) {
    return (
      <Alert
        severity="error"
        action={
          <Button color="inherit" size="small" onClick={() => void dispatch(fetchVoiceRetryPolicyThunk())}>
            {s.retry}
          </Button>
        }
      >
        {error}
      </Alert>
    )
  }
  return <Skeleton variant="rounded" height={200} aria-label={s.dialogTitle} />
}

function DialogFooter() {
  const dispatch = useAppDispatch()
  const saving = useAppSelector((state) => state.leadVoiceRetryPolicy.saving)
  const error = useAppSelector((state) => state.leadVoiceRetryPolicy.error)
  const isSaved = useAppSelector((state) => state.leadVoiceRetryPolicy.isSaved)
  const draft = useAppSelector((state) => state.leadVoiceRetryPolicy.draft)
  const canSave = draft != null && isRetryPolicyValid(draft) && !saving
  const hasInvalidDelay = draft != null && !draft.retryDelaysMinutes.every((delay) => delay >= 1 && delay <= 10_080)
  return (
    <>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        {hasInvalidDelay ? (
          <Typography variant="caption" color="warning.main" role="status">
            {s.delayInvalid}
          </Typography>
        ) : null}
        {isSaved ? (
          <Typography variant="caption" color="success.main" role="status">
            {s.saved}
          </Typography>
        ) : null}
        {error != null && draft != null ? (
          <Typography variant="caption" color="error" role="alert">
            {error}
          </Typography>
        ) : null}
      </Box>
      <Button onClick={() => dispatch(closeVoiceRetryDialogAct())}>{s.cancel}</Button>
      <Button
        variant="contained"
        disabled={!canSave}
        onClick={() => void dispatch(saveVoiceRetryPolicyThunk())}
        startIcon={saving ? <CircularProgress size={16} color="inherit" /> : null}
      >
        {saving ? s.saving : s.save}
      </Button>
    </>
  )
}

/** Dialog to define how many times and when the AI calls a lead that does not answer. */
export default function LeadVoiceRetryPolicyDialogCP() {
  const dispatch = useAppDispatch()
  const open = useAppSelector((state) => state.leadVoiceRetryPolicy.dialogOpen)
  const theme = useTheme()
  const isCompact = useMediaQuery(theme.breakpoints.down("sm"))
  return (
    <Dialog
      open={open}
      onClose={() => dispatch(closeVoiceRetryDialogAct())}
      fullWidth
      maxWidth="sm"
      fullScreen={isCompact}
      aria-labelledby="lead-voice-retry-policy-title"
    >
      <DialogTitle id="lead-voice-retry-policy-title" sx={{ pb: 0.5 }}>
        {s.dialogTitle}
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, fontWeight: 400 }}>
          {s.dialogLead}
        </Typography>
      </DialogTitle>
      <DialogContent dividers sx={{ mt: 1.5 }}>
        <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 2 }}>
          {s.howItWorks}
        </Typography>
        <DialogBody />
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 1.5 }}>
        <DialogFooter />
      </DialogActions>
    </Dialog>
  )
}
