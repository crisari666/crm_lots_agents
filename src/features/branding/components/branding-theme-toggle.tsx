import { Box, ToggleButton, ToggleButtonGroup, Typography } from "@mui/material"
import type { MouseEvent } from "react"
import { useAppDispatch, useAppSelector } from "../../../app/hooks"
import { RootState } from "../../../app/store"
import type { QuantumLotsThemeMode } from "../../../app/themes/quantumlots-theme"
import { brandingStrings as s } from "../../../i18n/locales/branding.strings"
import { setThemeMode } from "../slice/branding.slice"

/**
 * Dark / light theme mode toggle for branding preferences.
 */
export default function BrandingThemeToggle() {
  const dispatch = useAppDispatch()
  const themeMode = useAppSelector((state: RootState) => state.branding.themeMode)

  const handleChange = (
    _event: MouseEvent<HTMLElement>,
    value: QuantumLotsThemeMode | null,
  ): void => {
    if (value === null) {
      return
    }
    dispatch(setThemeMode(value))
  }

  return (
    <Box>
      <Typography variant="subtitle1" fontWeight={600} gutterBottom>
        {s.themeSection}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
        {s.themeHelper}
      </Typography>
      <ToggleButtonGroup
        exclusive
        size="small"
        value={themeMode}
        onChange={handleChange}
        aria-label={s.themeSection}
      >
        <ToggleButton value="dark" sx={{ cursor: "pointer", px: 2 }}>
          {s.themeDark}
        </ToggleButton>
        <ToggleButton value="light" sx={{ cursor: "pointer", px: 2 }}>
          {s.themeLight}
        </ToggleButton>
      </ToggleButtonGroup>
    </Box>
  )
}
