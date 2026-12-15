import React from "react"
import { Box, Stack, Typography } from "@mui/material"
import { HelpOutline } from "@mui/icons-material"
import { leadVoiceCallsStrings } from "../../../i18n/locales/lead-voice-calls.strings"

const s = leadVoiceCallsStrings.analysis

/** Verbatim questions the lead asked about the project: the main interest signal. */
export default function LeadVoiceAnalysisQuestionsCP({ questions }: { questions: string[] }): React.ReactElement {
  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" alignItems="baseline">
        <Typography variant="subtitle2" fontWeight={700}>
          {s.questionsTitle}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {s.questionsCount(questions.length)}
        </Typography>
      </Stack>
      {questions.length === 0 ? (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          {s.noQuestions}
        </Typography>
      ) : (
        <Box component="ul" sx={{ listStyle: "none", m: 0, mt: 0.75, p: 0 }}>
          {questions.map((question, index) => (
            <Stack component="li" key={`${index}-${question}`} direction="row" spacing={1} sx={{ py: 0.5 }}>
              <HelpOutline sx={{ fontSize: 18, mt: "2px", color: "info.main" }} aria-hidden />
              <Typography variant="body2">{question}</Typography>
            </Stack>
          ))}
        </Box>
      )}
    </Box>
  )
}
