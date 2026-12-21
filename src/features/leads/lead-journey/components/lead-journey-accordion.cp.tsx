import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Typography,
} from "@mui/material"
import ExpandMore from "@mui/icons-material/ExpandMore"
import type { ReactNode } from "react"

type Props = {
  id: string
  title: string
  defaultExpanded?: boolean
  children: ReactNode
}

/** Expandable section inside the Origen y contactos modal. */
export default function LeadJourneyAccordionCP({
  id,
  title,
  defaultExpanded = true,
  children,
}: Props) {
  const summaryId = `lead-journey-${id}-summary`
  const detailsId = `lead-journey-${id}-details`
  return (
    <Accordion
      disableGutters
      defaultExpanded={defaultExpanded}
      elevation={0}
      sx={{
        bgcolor: "transparent",
        "&:before": { display: "none" },
        borderBottom: 1,
        borderColor: "divider",
      }}
    >
      <AccordionSummary
        id={summaryId}
        aria-controls={detailsId}
        expandIcon={<ExpandMore />}
        sx={{
          px: 0,
          minHeight: 48,
          "& .MuiAccordionSummary-content": { my: 1 },
        }}
      >
        <Typography variant="subtitle1" fontWeight={700}>
          {title}
        </Typography>
      </AccordionSummary>
      <AccordionDetails id={detailsId} aria-labelledby={summaryId} sx={{ px: 0, pt: 0, pb: 1.5 }}>
        {children}
      </AccordionDetails>
    </Accordion>
  )
}
