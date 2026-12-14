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
import { evaluateTemplateRefIssues } from "../../lead-assistant/business-logic/render-template-preview"
import {
  closeVoiceBookingDialogAct,
  fetchVoiceBookingTemplateThunk,
  saveVoiceBookingTemplateThunk,
  setVoiceBookingDraftAct,
} from "../slice/lead-voice-booking-template.slice"
import LeadVoiceBookingTemplateEditorCP from "./lead-voice-booking-template-editor.cp"

const s = leadVoiceCallsStrings.bookingTemplate

function DialogBody() {
  const dispatch = useAppDispatch()
  const hasLoaded = useAppSelector((state) => state.leadVoiceBookingTemplate.hasLoaded)
  const error = useAppSelector((state) => state.leadVoiceBookingTemplate.error)
  const draft = useAppSelector((state) => state.leadVoiceBookingTemplate.draft)
  if (!hasLoaded && error != null) {
    return (
      <Alert
        severity="error"
        action={
          <Button color="inherit" size="small" onClick={() => void dispatch(fetchVoiceBookingTemplateThunk())}>
            {s.retry}
          </Button>
        }
      >
        {error}
      </Alert>
    )
  }
  if (!hasLoaded) {
    return <Skeleton variant="rounded" height={160} aria-label={s.dialogTitle} />
  }
  return (
    <LeadVoiceBookingTemplateEditorCP template={draft} onChange={(next) => dispatch(setVoiceBookingDraftAct(next))} />
  )
}

function DialogFooter() {
  const dispatch = useAppDispatch()
  const saving = useAppSelector((state) => state.leadVoiceBookingTemplate.saving)
  const error = useAppSelector((state) => state.leadVoiceBookingTemplate.error)
  const isSaved = useAppSelector((state) => state.leadVoiceBookingTemplate.isSaved)
  const hasLoaded = useAppSelector((state) => state.leadVoiceBookingTemplate.hasLoaded)
  const draft = useAppSelector((state) => state.leadVoiceBookingTemplate.draft)
  const approved = useAppSelector((state) => state.leadAssistant.setup.templates)
  const hasUnmapped =
    draft != null && evaluateTemplateRefIssues(draft, approved?.templates ?? null).unmappedVariables.length > 0
  const canSave = hasLoaded && !hasUnmapped && !saving
  return (
    <>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        {hasUnmapped ? (
          <Typography variant="caption" color="warning.main" role="status">
            {s.unmappedWarning}
          </Typography>
        ) : null}
        {isSaved ? (
          <Typography variant="caption" color="success.main" role="status">
            {s.saved}
          </Typography>
        ) : null}
        {error != null && hasLoaded ? (
          <Typography variant="caption" color="error" role="alert">
            {error}
          </Typography>
        ) : null}
      </Box>
      <Button onClick={() => dispatch(closeVoiceBookingDialogAct())}>{s.cancel}</Button>
      <Button
        variant="contained"
        disabled={!canSave}
        onClick={() => void dispatch(saveVoiceBookingTemplateThunk())}
        startIcon={saving ? <CircularProgress size={16} color="inherit" /> : null}
      >
        {saving ? s.saving : s.save}
      </Button>
    </>
  )
}

/** Dialog to choose the WhatsApp template sent after the AI books a call (applies to every voice lead). */
export default function LeadVoiceBookingTemplateDialogCP() {
  const dispatch = useAppDispatch()
  const open = useAppSelector((state) => state.leadVoiceBookingTemplate.dialogOpen)
  const theme = useTheme()
  const isCompact = useMediaQuery(theme.breakpoints.down("sm"))
  return (
    <Dialog
      open={open}
      onClose={() => dispatch(closeVoiceBookingDialogAct())}
      fullWidth
      maxWidth="sm"
      fullScreen={isCompact}
      aria-labelledby="lead-voice-booking-template-title"
    >
      <DialogTitle id="lead-voice-booking-template-title" sx={{ pb: 0.5 }}>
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
