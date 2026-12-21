import { Box, Stack, Typography } from "@mui/material"
import { leadVoiceCallsStrings as s } from "../../../i18n/locales/lead-voice-calls.strings"
import LeadVoiceRetryPolicyButtonCP from "../components/lead-voice-retry-policy-button.cp"
import LeadVoiceRetryPolicyDialogCP from "../components/lead-voice-retry-policy-dialog.cp"
import LeadVoiceBookingTemplateButtonCP from "../components/lead-voice-booking-template-button.cp"
import LeadVoiceBookingTemplateDialogCP from "../components/lead-voice-booking-template-dialog.cp"
import LeadVoiceCallDrawerCP from "../components/lead-voice-call-drawer.cp"
import LeadVoiceCallsFiltersCP from "../components/lead-voice-calls-filters.cp"
import LeadVoiceCallsMarketingResumeButtonCP from "../components/lead-voice-calls-marketing-resume-button.cp"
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
        <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap alignItems="center">
          <LeadVoiceCallsMarketingResumeButtonCP />
          <LeadVoiceRetryPolicyButtonCP />
          <LeadVoiceBookingTemplateButtonCP />
        </Stack>
      </Stack>
      <LeadVoiceCallsFiltersCP />
      <LeadVoiceCallsSummaryCP />
      <LeadVoiceCallsResultsCP />
      <LeadVoiceCallDrawerCP />
      <LeadVoiceBookingTemplateDialogCP />
      <LeadVoiceRetryPolicyDialogCP />
    </Box>
  )
}
