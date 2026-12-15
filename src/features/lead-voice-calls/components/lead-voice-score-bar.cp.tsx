import React from "react"
import { Box, LinearProgress, Typography } from "@mui/material"

type Props = {
  readonly label: string
  readonly value: number
  readonly caption?: string
  readonly color: "success" | "info" | "warning" | "error" | "primary"
}

/** Labelled 0-100 progress bar used by the call analysis KPIs. */
export default function LeadVoiceScoreBarCP({ label, value, caption, color }: Props): React.ReactElement {
  return (
    <Box>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", mb: 0.5 }}>
        <Typography variant="caption" color="text.secondary">
          {label}
        </Typography>
        <Typography variant="subtitle2" fontWeight={700} sx={{ fontVariantNumeric: "tabular-nums" }}>
          {value}
          <Typography component="span" variant="caption" color="text.secondary">
            {" "}
            / 100
          </Typography>
        </Typography>
      </Box>
      <LinearProgress
        variant="determinate"
        value={value}
        color={color}
        aria-label={label}
        sx={{ height: 8, borderRadius: 1, "& .MuiLinearProgress-bar": { transition: "transform 300ms ease" } }}
      />
      {caption ? (
        <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.5 }}>
          {caption}
        </Typography>
      ) : null}
    </Box>
  )
}
