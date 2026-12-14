import React from "react"
import { Box, Button, Skeleton, TableCell, TableRow, Typography } from "@mui/material"
import { PhoneInTalkOutlined, SearchOffOutlined } from "@mui/icons-material"
import { leadVoiceCallsStrings as s } from "../../../i18n/locales/lead-voice-calls.strings"

const SKELETON_ROWS = 6

export function LeadVoiceCallsLoadingRows({ columnCount }: { readonly columnCount: number }): React.ReactElement {
  return (
    <>
      {Array.from({ length: SKELETON_ROWS }, (_, index) => (
        <TableRow key={index} aria-hidden>
          {Array.from({ length: columnCount }, (__, cell) => (
            <TableCell key={cell}>
              <Skeleton variant="text" />
            </TableCell>
          ))}
        </TableRow>
      ))}
    </>
  )
}

type EmptyProps = {
  readonly columnCount: number
  readonly hasActiveFilters: boolean
  readonly onClearFilters: () => void
}

/** Says what is missing, why, and offers the one action that can change it. */
export function LeadVoiceCallsEmptyRow({ columnCount, hasActiveFilters, onClearFilters }: EmptyProps): React.ReactElement {
  const Icon = hasActiveFilters ? SearchOffOutlined : PhoneInTalkOutlined
  return (
    <TableRow>
      <TableCell colSpan={columnCount}>
        <Box sx={{ py: 7, textAlign: "center", maxWidth: 460, mx: "auto" }}>
          <Icon sx={{ fontSize: 40, color: "text.disabled" }} />
          <Typography variant="subtitle1" fontWeight={600} sx={{ mt: 1 }}>
            {hasActiveFilters ? s.emptyFilteredTitle : s.emptyTitle}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            {hasActiveFilters ? s.emptyFilteredHint : s.emptyHint}
          </Typography>
          {hasActiveFilters ? (
            <Button size="small" sx={{ mt: 1.5 }} onClick={onClearFilters}>
              {s.clearFilters}
            </Button>
          ) : null}
        </Box>
      </TableCell>
    </TableRow>
  )
}
