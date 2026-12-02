import { Box, Button, Stack, Typography } from "@mui/material"
import { ChangeEvent, useRef } from "react"
import { useAppDispatch, useAppSelector } from "../../../app/hooks"
import { RootState } from "../../../app/store"
import { brandingStrings as s } from "../../../i18n/locales/branding.strings"
import { clearLogo, setLogo } from "../slice/branding.slice"
import defaultIcon from "../../../assets/quantumlots-icon.png"

const MAX_LOGO_BYTES = 512 * 1024

/**
 * Logo upload / preview / reset for branding preferences.
 */
export default function BrandingLogoField() {
  const dispatch = useAppDispatch()
  const logoDataUrl = useAppSelector((state: RootState) => state.branding.logoDataUrl)
  const inputRef = useRef<HTMLInputElement>(null)
  const previewSrc = logoDataUrl ?? defaultIcon

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>): void => {
    const file = event.target.files?.[0]
    if (file === undefined) {
      return
    }
    if (!file.type.startsWith("image/") || file.size > MAX_LOGO_BYTES) {
      event.target.value = ""
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === "string") {
        dispatch(setLogo(reader.result))
      }
    }
    reader.readAsDataURL(file)
    event.target.value = ""
  }

  return (
    <Box>
      <Typography variant="subtitle1" fontWeight={600} gutterBottom>
        {s.logoSection}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
        {s.logoHelper}
      </Typography>
      <Stack direction="row" spacing={2} alignItems="center">
        <Box
          component="img"
          src={previewSrc}
          alt="Logo preview"
          sx={{
            width: 56,
            height: 56,
            objectFit: "contain",
            borderRadius: 1,
            border: (theme) => `1px solid ${theme.palette.divider}`,
            p: 0.5,
            bgcolor: "background.default",
          }}
        />
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          <Button
            variant="outlined"
            onClick={() => inputRef.current?.click()}
            sx={{ cursor: "pointer" }}
          >
            {s.uploadLogo}
          </Button>
          <Button
            variant="text"
            color="inherit"
            disabled={logoDataUrl === null}
            onClick={() => dispatch(clearLogo())}
            sx={{ cursor: "pointer" }}
          >
            {s.clearLogo}
          </Button>
        </Stack>
      </Stack>
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        hidden
        onChange={handleFileChange}
      />
    </Box>
  )
}
