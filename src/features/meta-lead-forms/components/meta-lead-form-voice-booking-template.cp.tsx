import { Alert, Box, Stack, Typography } from "@mui/material"
import { useEffect, useMemo } from "react"
import { useAppDispatch, useAppSelector } from "../../../app/hooks"
import { metaLeadFormsStrings as s } from "../../../i18n/locales/meta-lead-forms.strings"
import { renderTemplatePreview } from "../../lead-assistant/business-logic/render-template-preview"
import TemplatePickerCP from "../../lead-assistant/components/shared/template-picker.cp"
import TemplateVariableMappingCP from "../../lead-assistant/components/shared/template-variable-mapping.cp"
import { fetchTemplatesThunk } from "../../lead-assistant/slice/lead-assistant-setup.slice"
import type {
  LeadTemplateBindingSource,
  LeadTemplateRenderContext,
} from "../../lead-assistant/types/lead-assistant.types"
import { patchDraftAct } from "../slice/meta-lead-forms.slice"

const VOICE_BOOKING_SOURCES: readonly LeadTemplateBindingSource[] = [
  "customer_first_name",
  "schedule_date",
  "schedule_time",
  "advisor_name",
  "advisor_whatsapp",
  "business_name",
  "static",
]

/** Approved template sent after a voice booking when the lead has no open 24h WhatsApp window. */
export default function MetaLeadFormVoiceBookingTemplateCP() {
  const dispatch = useAppDispatch()
  const template = useAppSelector((state) => state.metaLeadForms.draft.voiceBookingTemplate)
  useEffect(() => {
    void dispatch(fetchTemplatesThunk(false))
  }, [dispatch])
  const context = useMemo<LeadTemplateRenderContext>(
    () => ({
      firstName: s.voiceBookingSampleFirstName,
      assistantName: "",
      businessName: s.voiceBookingSampleBusiness,
      projectTitle: "",
      scheduleDate: s.voiceBookingSampleDate,
      scheduleTime: s.voiceBookingSampleTime,
      advisorName: s.voiceBookingSampleAdvisor,
      advisorWhatsapp: s.voiceBookingSampleWhatsapp,
    }),
    [],
  )
  return (
    <Stack spacing={1.5}>
      <Box>
        <Typography variant="subtitle2" fontWeight={600}>
          {s.voiceBookingTitle}
        </Typography>
        <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
          {s.voiceBookingHelper}
        </Typography>
      </Box>
      <TemplatePickerCP
        id="meta-lead-form-voice-booking-template"
        label={s.voiceBookingTemplateLabel}
        value={template}
        helperText={s.voiceBookingVariablesHint}
        onChange={(next) => dispatch(patchDraftAct({ voiceBookingTemplate: next }))}
      />
      {template == null ? (
        <Alert severity="info" role="status">
          {s.voiceBookingEmpty}
        </Alert>
      ) : (
        <>
          <TemplateVariableMappingCP
            idPrefix="meta-lead-form-voice-booking"
            value={template}
            sources={VOICE_BOOKING_SOURCES}
            onChange={(next) => dispatch(patchDraftAct({ voiceBookingTemplate: next }))}
          />
          <Typography variant="caption" color="text.secondary" sx={{ whiteSpace: "pre-wrap" }}>
            {s.voiceBookingPreview}: {renderTemplatePreview(template, context)}
          </Typography>
        </>
      )}
    </Stack>
  )
}
