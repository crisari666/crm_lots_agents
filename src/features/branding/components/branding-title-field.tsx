import { useEffect } from "react"
import { TextField, Typography, Box } from "@mui/material"
import { useAppDispatch, useAppSelector } from "../../../app/hooks"
import { RootState } from "../../../app/store"
import { brandingStrings as s } from "../../../i18n/locales/branding.strings"
import { setTitle } from "../slice/branding.slice"
import { syncBrandTitleThunk } from "../slice/sync-brand-title.thunk"

const SYNC_DEBOUNCE_MS = 800

/**
 * Controlled field for the custom brand title (empty = default wordmark).
 */
export default function BrandingTitleField() {
  const dispatch = useAppDispatch()
  const title = useAppSelector((state: RootState) => state.branding.title)
  useEffect(() => {
    const timer = window.setTimeout(() => void dispatch(syncBrandTitleThunk(title)), SYNC_DEBOUNCE_MS)
    return () => window.clearTimeout(timer)
  }, [dispatch, title])
  return (
    <Box>
      <Typography variant="subtitle1" fontWeight={600} gutterBottom>
        {s.titleSection}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
        {s.titleHelper}
      </Typography>
      <TextField
        fullWidth
        size="small"
        label={s.titleLabel}
        placeholder={s.titlePlaceholder}
        value={title}
        onChange={(event) => dispatch(setTitle(event.target.value))}
      />
    </Box>
  )
}
