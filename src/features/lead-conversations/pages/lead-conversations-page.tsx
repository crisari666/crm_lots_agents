import { Box, Stack, Typography } from "@mui/material"
import { leadConversationsStrings as s } from "../../../i18n/locales/lead-conversations.strings"
import LeadConversationChatDrawerCP from "../components/lead-conversation-chat-drawer.cp"
import LeadConversationNoticeCP from "../components/lead-conversation-notice.cp"
import LeadConversationsFiltersCP from "../components/lead-conversations-filters.cp"
import LeadConversationsMarketingResumeButtonCP from "../components/lead-conversations-marketing-resume-button.cp"
import LeadConversationsStatsCP from "../components/lead-conversations-stats.cp"
import LeadConversationsTableCP from "../components/lead-conversations-table.cp"

export default function LeadConversationsPage() {
  return (
    <Box sx={{ p: 3 }}>
      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={1.5}
        alignItems={{ sm: "flex-start" }}
        justifyContent="space-between"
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
        <LeadConversationsMarketingResumeButtonCP />
      </Stack>
      <LeadConversationsStatsCP />
      <LeadConversationsFiltersCP />
      <LeadConversationsTableCP />
      <LeadConversationChatDrawerCP />
      <LeadConversationNoticeCP />
    </Box>
  )
}
