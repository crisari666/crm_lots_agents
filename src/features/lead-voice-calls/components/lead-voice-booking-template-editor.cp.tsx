import { Alert, Stack, Typography } from "@mui/material"
import { useEffect, useMemo } from "react"
import { useAppDispatch, useAppSelector } from "../../../app/hooks"
import { leadVoiceCallsStrings } from "../../../i18n/locales/lead-voice-calls.strings"
import { renderTemplatePreview } from "../../lead-assistant/business-logic/render-template-preview"
import TemplatePickerCP from "../../lead-assistant/components/shared/template-picker.cp"
import TemplateVariableMappingCP from "../../lead-assistant/components/shared/template-variable-mapping.cp"
import { fetchTemplatesThunk } from "../../lead-assistant/slice/lead-assistant-setup.slice"
import type {
  LeadTemplateBindingSource,
  LeadTemplateRef,
  LeadTemplateRenderContext,
} from "../../lead-assistant/types/lead-assistant.types"

const s = leadVoiceCallsStrings.bookingTemplate

const VOICE_BOOKING_SOURCES: readonly LeadTemplateBindingSource[] = [
  "customer_first_name",
  "schedule_date",
  "schedule_time",
  "advisor_name",
  "advisor_whatsapp",
  "business_name",
  "static",
]

type Props = {
  readonly template: LeadTemplateRef | null
  readonly onChange: (next: LeadTemplateRef | null) => void
}

/** Template picker, variable mapping and live preview for the post-booking WhatsApp confirmation. */
export default function LeadVoiceBookingTemplateEditorCP({ template, onChange }: Props) {
  const dispatch = useAppDispatch()
  const brandTitle = useAppSelector((state) => state.branding.title).trim()
  useEffect(() => {
    void dispatch(fetchTemplatesThunk(false))
  }, [dispatch])
  const context = useMemo<LeadTemplateRenderContext>(
    () => ({
      firstName: s.previewFirstName,
      assistantName: "",
      businessName: brandTitle || s.previewBusinessFallback,
      projectTitle: "",
      scheduleDate: s.previewDate,
      scheduleTime: s.previewTime,
      advisorName: s.previewAdvisor,
      advisorWhatsapp: s.previewWhatsapp,
    }),
    [brandTitle],
  )
  return (
    <Stack spacing={1.5}>
      <TemplatePickerCP
        id="lead-voice-booking-template"
        label={s.templateLabel}
        value={template}
        helperText={s.variablesHint}
        onChange={onChange}
      />
      {template == null ? (
        <Alert severity="info" role="status">
          {s.emptyTemplate}
        </Alert>
      ) : (
        <>
          <TemplateVariableMappingCP
            idPrefix="lead-voice-booking"
            value={template}
            sources={VOICE_BOOKING_SOURCES}
            onChange={onChange}
          />
          <Stack spacing={0.5} sx={{ p: 1.5, bgcolor: "action.hover", borderLeft: 3, borderColor: "primary.main" }}>
            <Typography variant="overline" color="text.secondary">
              {s.preview}
            </Typography>
            <Typography variant="body2" sx={{ whiteSpace: "pre-wrap" }}>
              {renderTemplatePreview(template, context)}
            </Typography>
          </Stack>
        </>
      )}
    </Stack>
  )
}
