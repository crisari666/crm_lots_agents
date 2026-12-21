import { Box, Typography } from "@mui/material"
import { leadsStrings as s } from "../../../../i18n/locales/leads.strings"
import type { LeadJourneyFormAnswer } from "../types/lead-journey.types"
import LeadJourneyFactRowCP from "./lead-journey-fact-row.cp"

type Props = {
  answers: readonly LeadJourneyFormAnswer[]
  hideTitle?: boolean
}

/** Mapped Meta form answers for the displayed customer. */
export default function LeadJourneyFormAnswersCP({ answers, hideTitle = false }: Props) {
  return (
    <Box sx={{ mt: hideTitle ? 0 : 3 }}>
      {hideTitle ? null : (
        <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 0.5 }}>
          {s.journeyFormTitle}
        </Typography>
      )}
      {answers.length === 0 ? (
        <Typography variant="body2" color="text.secondary" sx={{ fontSize: 14 }}>
          {s.journeyFormEmpty}
        </Typography>
      ) : (
        answers.map((answer) => (
          <LeadJourneyFactRowCP key={`${answer.label}:${answer.value}`} label={answer.label} value={answer.value} />
        ))
      )}
    </Box>
  )
}
