import { Box, Stack, Typography } from "@mui/material"
import { journeyPendingTitle } from "../business-logic/lead-journey-copy"
import type { LeadJourneyPending } from "../types/lead-journey.types"

type Props = {
  item: LeadJourneyPending
  isLast: boolean
}

/** Hollow next-step node: what has not happened yet. */
export default function LeadJourneyPendingRowCP({ item, isLast }: Props) {
  return (
    <Stack component="li" direction="row" spacing={1.5} sx={{ listStyle: "none" }}>
      <Stack alignItems="center" sx={{ width: 18 }}>
        <Box
          aria-hidden
          sx={{
            width: 10,
            height: 10,
            mt: 0.7,
            borderRadius: "50%",
            border: 2,
            borderColor: "text.secondary",
            bgcolor: "transparent",
          }}
        />
        {!isLast ? (
          <Box
            aria-hidden
            sx={{
              flex: 1,
              width: 0,
              minHeight: 18,
              mt: 0.5,
              borderLeft: "2px dashed",
              borderColor: "divider",
            }}
          />
        ) : null}
      </Stack>
      <Box sx={{ pb: isLast ? 0 : 1.5, flex: 1 }}>
        <Typography variant="body2" color="text.secondary">
          {journeyPendingTitle(item)}
        </Typography>
      </Box>
    </Stack>
  )
}
