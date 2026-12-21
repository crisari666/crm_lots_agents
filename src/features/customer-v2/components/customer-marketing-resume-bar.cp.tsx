import { Box, Stack, Typography } from "@mui/material"

type Props = {
  label: string
  count: number
  total: number
  fill: string
  muted?: boolean
}

function barWidth(count: number, total: number): string {
  if (total <= 0 || count <= 0) {
    return "0%"
  }
  return `${Math.max(3, Math.round((count / total) * 100))}%`
}

/** Horizontal share bar with a wrapping label and the customer count. */
export default function CustomerMarketingResumeBarCP({
  label,
  count,
  total,
  fill,
  muted = false,
}: Props) {
  return (
    <Box sx={{ py: 0.85 }}>
      <Stack direction="row" justifyContent="space-between" alignItems="baseline" spacing={2} sx={{ mb: 0.5 }}>
        <Typography
          variant="body2"
          sx={{
            fontSize: 14,
            fontWeight: muted ? 400 : 500,
            color: muted ? "text.secondary" : "text.primary",
            pr: 1,
            overflowWrap: "anywhere",
          }}
        >
          {label}
        </Typography>
        <Typography variant="body2" sx={{ fontSize: 14, fontWeight: 700, flexShrink: 0 }}>
          {count}
        </Typography>
      </Stack>
      <Box
        aria-hidden
        sx={{
          height: 8,
          borderRadius: 1,
          bgcolor: "action.hover",
          overflow: "hidden",
        }}
      >
        <Box sx={{ width: barWidth(count, total), height: "100%", bgcolor: fill }} />
      </Box>
    </Box>
  )
}
