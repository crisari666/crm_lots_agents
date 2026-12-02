import { Box, Button, Stack, Typography } from "@mui/material"
import { useAppDispatch } from "../../../app/hooks"
import { brandingStrings as s } from "../../../i18n/locales/branding.strings"
import { resetBranding } from "../slice/branding.slice"
import BrandingLogoField from "./branding-logo-field"
import BrandingPreview from "./branding-preview"
import BrandingThemeToggle from "./branding-theme-toggle"
import BrandingTitleField from "./branding-title-field"

/**
 * Branding settings form sections (subscribed leaf; used by the thin page shell).
 */
export default function BrandingSettingsPanel() {
  const dispatch = useAppDispatch()
  return (
    <Stack spacing={4} maxWidth={560}>
      <BrandingPreview />
      <BrandingTitleField />
      <BrandingLogoField />
      <BrandingThemeToggle />
      <Box>
        <Button
          variant="outlined"
          color="inherit"
          onClick={() => dispatch(resetBranding())}
          sx={{ cursor: "pointer" }}
        >
          {s.resetAll}
        </Button>
        <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 1 }}>
          {s.saveHint}
        </Typography>
      </Box>
    </Stack>
  )
}
