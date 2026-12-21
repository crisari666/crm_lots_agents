import { Box, Typography } from "@mui/material"
import { useTheme } from "@mui/material/styles"
import type { CustomerMarketingResumeRank } from "../types/customer-marketing-resume.types"
import CustomerMarketingResumeBarCP from "./customer-marketing-resume-bar.cp"

type Props = {
  title: string
  rows: readonly CustomerMarketingResumeRank[]
  unknownCount: number
  unknownLabel: string
  emptyLabel: string
  total: number
}

/** Ranked campaign or form names as share bars for the filtered marketing resume. */
export default function CustomerMarketingResumeRankCP({
  title,
  rows,
  unknownCount,
  unknownLabel,
  emptyLabel,
  total,
}: Props) {
  const theme = useTheme()
  return (
    <Box sx={{ mt: 3 }}>
      <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 0.5 }}>
        {title}
      </Typography>
      {rows.length === 0 && unknownCount === 0 ? (
        <Typography variant="body2" color="text.secondary" sx={{ fontSize: 14 }}>
          {emptyLabel}
        </Typography>
      ) : (
        <>
          {rows.map((row) => (
            <CustomerMarketingResumeBarCP
              key={row.name}
              label={row.name}
              count={row.count}
              total={total}
              fill={theme.palette.primary.main}
            />
          ))}
          {unknownCount > 0 ? (
            <CustomerMarketingResumeBarCP
              label={unknownLabel}
              count={unknownCount}
              total={total}
              fill={theme.palette.action.disabled}
              muted
            />
          ) : null}
        </>
      )}
    </Box>
  )
}
