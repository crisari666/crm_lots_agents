import { Stack, Typography } from "@mui/material"

type Props = {
  label: string
  value: string
}

/** One survey-sheet fact: muted label, stronger value. */
export default function LeadJourneyFactRowCP({ label, value }: Props) {
  return (
    <Stack
      direction={{ xs: "column", sm: "row" }}
      spacing={{ xs: 0.25, sm: 2 }}
      sx={{ py: 0.75, borderBottom: "1px solid", borderColor: "divider" }}
    >
      <Typography variant="body2" color="text.secondary" sx={{ minWidth: { sm: 132 }, fontSize: 14 }}>
        {label}
      </Typography>
      <Typography variant="body1" sx={{ fontSize: 16, fontWeight: 500 }}>
        {value}
      </Typography>
    </Stack>
  )
}
