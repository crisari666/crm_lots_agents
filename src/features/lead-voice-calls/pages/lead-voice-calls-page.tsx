import { Box, Stack, Typography } from "@mui/material"
import { leadVoiceCallsStrings as s } from "../../../i18n/locales/lead-voice-calls.strings"
import LeadVoiceBookingTemplateButtonCP from "../components/lead-voice-booking-template-button.cp"
import LeadVoiceBookingTemplateDialogCP from "../components/lead-voice-booking-template-dialog.cp"
import LeadVoiceCallDrawerCP from "../components/lead-voice-call-drawer.cp"
import LeadVoiceCallsFiltersCP from "../components/lead-voice-calls-filters.cp"
import LeadVoiceCallsResultsCP from "../components/lead-voice-calls-results.cp"
import LeadVoiceCallsSummaryCP from "../components/lead-voice-calls-summary.cp"

export default function LeadVoiceCallsPage() {
  return (
    <Box sx={{ p: 3 }}>
      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={1.5}
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", sm: "flex-start" }}
        sx={{ mb: 2 }}
      >
        <Box>
          <Typography variant="h5" fontWeight={600} gutterBottom>
            {s.title}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 720 }}>
            {s.subtitle}
          </Typography>
        </Box>
        <LeadVoiceBookingTemplateButtonCP />
      </Stack>
      <LeadVoiceCallsFiltersCP />
      <LeadVoiceCallsSummaryCP />
      <LeadVoiceCallsResultsCP />
      <LeadVoiceCallDrawerCP />
      <LeadVoiceBookingTemplateDialogCP />
    </Box>
  )
}
