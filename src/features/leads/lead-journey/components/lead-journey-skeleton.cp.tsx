import { Box, Skeleton, Stack } from "@mui/material"

/** Placeholder that mirrors the headline, accordion headers, and collapsed history. */
export default function LeadJourneySkeletonCP() {
  return (
    <Box>
      <Skeleton width={120} height={24} sx={{ mb: 1.5 }} />
      <Skeleton width="70%" height={36} sx={{ mb: 1 }} />
      <Skeleton width="40%" sx={{ mb: 2 }} />
      {Array.from({ length: 5 }, (_, index) => (
        <Stack
          key={`section-${index}`}
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          sx={{ py: 1.25, borderBottom: 1, borderColor: "divider" }}
        >
          <Skeleton width="42%" height={24} />
          <Skeleton variant="circular" width={20} height={20} />
        </Stack>
      ))}
    </Box>
  )
}
