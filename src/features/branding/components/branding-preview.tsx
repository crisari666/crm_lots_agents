import { Box, Stack, Typography } from "@mui/material"
import { useAppSelector } from "../../../app/hooks"
import { RootState } from "../../../app/store"
import { brandingStrings as s } from "../../../i18n/locales/branding.strings"
import defaultIcon from "../../../assets/quantumlots-icon.png"
import defaultTitle from "../../../assets/quantumlots-title.png"

/**
 * Live preview of drawer brand chrome (icon + title/wordmark).
 */
export default function BrandingPreview() {
  const { title, logoDataUrl } = useAppSelector((state: RootState) => state.branding)
  const trimmedTitle = title.trim()
  return (
    <Box>
      <Typography variant="subtitle1" fontWeight={600} gutterBottom>
        {s.previewSection}
      </Typography>
      <Stack
        direction="row"
        spacing={1.5}
        alignItems="center"
        sx={{
          p: 1.5,
          borderRadius: 2,
          border: (theme) => `1px solid ${theme.palette.divider}`,
          bgcolor: "background.paper",
          maxWidth: 360,
        }}
      >
        <Box
          component="img"
          src={logoDataUrl ?? defaultIcon}
          alt=""
          aria-hidden
          sx={{ width: 36, height: 36, objectFit: "contain" }}
        />
        {trimmedTitle !== "" ? (
          <Typography variant="h6" noWrap>
            {trimmedTitle}
          </Typography>
        ) : (
          <Box
            component="img"
            src={defaultTitle}
            alt="QuantumLots"
            sx={{ height: 28, maxWidth: 200, objectFit: "contain" }}
          />
        )}
      </Stack>
    </Box>
  )
}
