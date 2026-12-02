import { Box, Typography } from "@mui/material"
import { brandingStrings as s } from "../../../i18n/locales/branding.strings"
import BrandingSettingsPanel from "../components/branding-settings-panel"

/**
 * Thin route shell for branding / appearance settings.
 */
export default function BrandingSettingsPage() {
  return (
    <Box sx={{ p: { xs: 1, md: 0 }, maxWidth: 720 }}>
      <Typography variant="h5" component="h1" gutterBottom>
        {s.pageTitle}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        {s.pageSubtitle}
      </Typography>
      <BrandingSettingsPanel />
    </Box>
  )
}
