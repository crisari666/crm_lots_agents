import { Box, Stack, Typography, useMediaQuery, useTheme } from "@mui/material"
import { leadsStrings as s } from "../../../../i18n/locales/leads.strings"
import {
  LEAD_JOURNEY_RAIL_PHASES,
  journeyPhaseLabel,
} from "../business-logic/lead-journey-copy"
import type { LeadJourneyPhase } from "../types/lead-journey.types"

type Props = {
  currentPhase: LeadJourneyPhase
}

function phaseIndex(phase: LeadJourneyPhase): number {
  if (phase === "closed") {
    return LEAD_JOURNEY_RAIL_PHASES.length
  }
  return LEAD_JOURNEY_RAIL_PHASES.indexOf(phase)
}

/** Horizontal arrival phases: filled past, cyan current, hollow future. */
export default function LeadJourneyPhaseRailCP({ currentPhase }: Props) {
  const theme = useTheme()
  const isCompact = useMediaQuery(theme.breakpoints.down("sm"))
  const currentIndex = phaseIndex(currentPhase)
  return (
    <Box sx={{ mb: 2.5 }}>
      {isCompact ? (
        <Typography variant="body2" fontWeight={600} sx={{ mb: 1 }}>
          {s.journeyCurrentPhase}: {journeyPhaseLabel(currentPhase)}
        </Typography>
      ) : null}
      <Stack
        direction="row"
        alignItems="flex-start"
        sx={{ overflowX: "auto", pb: 0.5, gap: 0 }}
        aria-label={s.journeyRailLabel}
      >
        {LEAD_JOURNEY_RAIL_PHASES.map((phase, index) => {
          const isDone = index < currentIndex
          const isCurrent = index === currentIndex && currentPhase !== "closed"
          const isLast = index === LEAD_JOURNEY_RAIL_PHASES.length - 1
          return (
            <Stack key={phase} direction="row" alignItems="center" sx={{ flex: isLast ? "0 0 auto" : 1 }}>
              <Stack alignItems="center" spacing={0.75} sx={{ minWidth: isCompact ? 56 : 72 }}>
                <Box
                  aria-hidden
                  sx={{
                    width: isCurrent ? 14 : 10,
                    height: isCurrent ? 14 : 10,
                    borderRadius: "50%",
                    bgcolor: isDone || isCurrent ? "primary.main" : "transparent",
                    border: 2,
                    borderColor: isDone || isCurrent ? "primary.main" : "divider",
                    boxShadow: isCurrent ? "0 0 0 4px rgba(0, 194, 203, 0.22)" : "none",
                  }}
                />
                <Typography
                  variant="caption"
                  sx={{
                    color: isCurrent ? "primary.main" : isDone ? "text.primary" : "text.secondary",
                    fontWeight: isCurrent ? 700 : 500,
                    textAlign: "center",
                    lineHeight: 1.2,
                  }}
                >
                  {journeyPhaseLabel(phase)}
                </Typography>
              </Stack>
              {!isLast ? (
                <Box
                  aria-hidden
                  sx={{
                    flex: 1,
                    height: 2,
                    mb: 2.5,
                    bgcolor: index < currentIndex ? "primary.main" : "divider",
                    minWidth: 12,
                  }}
                />
              ) : null}
            </Stack>
          )
        })}
      </Stack>
    </Box>
  )
}
