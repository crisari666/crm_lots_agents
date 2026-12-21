import { Box, Stack, Typography } from "@mui/material"
import { alpha, useTheme } from "@mui/material/styles"
import { leadsStrings as s } from "../../../i18n/locales/leads.strings"
import type { CustomerMarketingResumeAdvisorCalls } from "../types/customer-marketing-resume.types"
import CustomerMarketingResumeBarCP from "./customer-marketing-resume-bar.cp"

type Props = {
  customerCount: number
  advisorCalls: CustomerMarketingResumeAdvisorCalls
}

type MixSegment = {
  key: string
  label: string
  count: number
  fill: string
}

function segmentWidth(count: number, total: number): string {
  if (total <= 0 || count <= 0) {
    return "0%"
  }
  return `${(count / total) * 100}%`
}

/** Stacked call outcomes for the filtered set, then bot versus office bookings. */
export default function CustomerMarketingResumeCallMixCP({ customerCount, advisorCalls }: Props) {
  const theme = useTheme()
  const botScheduledCount = advisorCalls.botScheduledCount ?? 0
  const officeScheduledCount = advisorCalls.officeScheduledCount ?? 0
  const segments: MixSegment[] = [
    {
      key: "completed",
      label: s.marketingResumeCallCompleted,
      count: advisorCalls.completedCount,
      fill: theme.palette.primary.main,
    },
    {
      key: "pending",
      label: s.marketingResumeCallPending,
      count: advisorCalls.pendingCount,
      fill: alpha(theme.palette.primary.main, 0.55),
    },
    {
      key: "cancelled",
      label: s.marketingResumeCallCancelled,
      count: advisorCalls.cancelledOnlyCount,
      fill: theme.palette.error.main,
    },
    {
      key: "never",
      label: s.marketingResumeCallNever,
      count: advisorCalls.neverScheduledCount,
      fill: alpha(theme.palette.text.secondary, 0.35),
    },
  ]
  const mixLabel = segments
    .map((segment) => `${segment.label} ${segment.count}`)
    .join(", ")
  return (
    <Box sx={{ mt: 2.5 }}>
      <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 1 }}>
        {s.journeyFactAdvisorCall}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ fontSize: 14, mb: 1 }}>
        {s.marketingResumeScheduledShare(advisorCalls.scheduledCount, customerCount)}
      </Typography>
      <Box
        role="img"
        aria-label={mixLabel}
        sx={{
          display: "flex",
          height: 14,
          borderRadius: 1,
          overflow: "hidden",
          bgcolor: "action.hover",
          mb: 1.25,
        }}
      >
        {segments.map((segment) =>
          segment.count > 0 ? (
            <Box
              key={segment.key}
              sx={{ width: segmentWidth(segment.count, customerCount), bgcolor: segment.fill }}
            />
          ) : null
        )}
      </Box>
      <Stack spacing={0.5} sx={{ mb: 1.5 }}>
        {segments.map((segment) => (
          <Stack key={segment.key} direction="row" alignItems="center" spacing={1}>
            <Box sx={{ width: 8, height: 8, borderRadius: 0.5, bgcolor: segment.fill, flexShrink: 0 }} />
            <Typography variant="body2" color="text.secondary" sx={{ fontSize: 13, flex: 1 }}>
              {segment.label}
            </Typography>
            <Typography variant="body2" sx={{ fontSize: 13, fontWeight: 700 }}>
              {segment.count}
            </Typography>
          </Stack>
        ))}
      </Stack>
      <CustomerMarketingResumeBarCP
        label={s.marketingResumeCallBot}
        count={botScheduledCount}
        total={Math.max(advisorCalls.scheduledCount, 1)}
        fill={theme.palette.primary.main}
      />
      <CustomerMarketingResumeBarCP
        label={s.marketingResumeCallOffice}
        count={officeScheduledCount}
        total={Math.max(advisorCalls.scheduledCount, 1)}
        fill={alpha(theme.palette.primary.main, 0.55)}
      />
    </Box>
  )
}
