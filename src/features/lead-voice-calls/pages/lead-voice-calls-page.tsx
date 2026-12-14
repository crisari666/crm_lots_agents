import { Box, Typography } from "@mui/material"
import { leadVoiceCallsStrings as s } from "../../../i18n/locales/lead-voice-calls.strings"
import LeadVoiceCallDrawerCP from "../components/lead-voice-call-drawer.cp"
import LeadVoiceCallsFiltersCP from "../components/lead-voice-calls-filters.cp"
import LeadVoiceCallsResultsCP from "../components/lead-voice-calls-results.cp"
import LeadVoiceCallsSummaryCP from "../components/lead-voice-calls-summary.cp"

export default function LeadVoiceCallsPage() {
  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h5" fontWeight={600} gutterBottom>
        {s.title}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2, maxWidth: 720 }}>
        {s.subtitle}
      </Typography>
      <LeadVoiceCallsFiltersCP />
      <LeadVoiceCallsSummaryCP />
      <LeadVoiceCallsResultsCP />
      <LeadVoiceCallDrawerCP />
    </Box>
  )
}
