import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  Typography,
} from "@mui/material"
import { useAppDispatch, useAppSelector } from "../../../app/hooks"
import { leadsStrings as s } from "../../../i18n/locales/leads.strings"
import { formatJourneyWhen } from "../../leads/lead-journey/business-logic/group-journey-events-by-day"
import {
  clearMarketingResumeAct,
  retryMarketingResumeThunk,
  type MarketingResumeCohort,
} from "../redux/customer-marketing-resume.slice"
import CustomerMarketingResumeCallMixCP from "./customer-marketing-resume-call-mix.cp"
import CustomerMarketingResumeRankCP from "./customer-marketing-resume-rank.cp"

type Props = {
  open: boolean
  cohort: MarketingResumeCohort
  onClose: () => void
}

function arrivalWindow(from?: string, to?: string): string {
  if (!from && !to) {
    return s.marketingResumeNoArrival
  }
  if (from && to && from !== to) {
    return s.marketingResumeArrivalRange(formatJourneyWhen(from), formatJourneyWhen(to))
  }
  return formatJourneyWhen(from ?? to ?? "")
}

/** Cohort marketing resume for the people matching the applied filters. */
export default function CustomerMarketingResumeDialogCP({ open, cohort, onClose }: Props) {
  const dispatch = useAppDispatch()
  const loading = useAppSelector((state) => state.customerMarketingResume.loading)
  const error = useAppSelector((state) => state.customerMarketingResume.error)
  const data = useAppSelector((state) => state.customerMarketingResume.data)
  const handleClose = (): void => {
    dispatch(clearMarketingResumeAct())
    onClose()
  }
  const emptyLabel = cohort === "leads" ? s.marketingResumeLeadEmpty : s.marketingResumeEmpty
  const countLabel =
    cohort === "leads"
      ? s.marketingResumeLeadCount(data?.customerCount ?? 0)
      : s.marketingResumeCount(data?.customerCount ?? 0)
  return (
    <Dialog
      open={open}
      onClose={handleClose}
      fullWidth
      maxWidth="md"
      scroll="paper"
      aria-labelledby="customer-marketing-resume-title"
    >
      <DialogTitle id="customer-marketing-resume-title" sx={{ fontWeight: 700 }}>
        {s.marketingResumeTitle}
      </DialogTitle>
      <DialogContent dividers>
        {loading && !data ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
            <CircularProgress size={28} />
          </Box>
        ) : null}
        {error ? (
          <Alert
            severity="error"
            action={
              <Button
                color="inherit"
                size="small"
                onClick={() => void dispatch(retryMarketingResumeThunk())}
                sx={{ cursor: "pointer" }}
              >
                {s.journeyRetry}
              </Button>
            }
          >
            {error}
          </Alert>
        ) : null}
        {data && data.customerCount === 0 ? (
          <Typography variant="body2" color="text.secondary">
            {emptyLabel}
          </Typography>
        ) : null}
        {data && data.customerCount > 0 ? (
          <Box>
            <Typography
              component="h2"
              sx={{
                fontWeight: 700,
                fontSize: { xs: 22, sm: 26 },
                letterSpacing: "-0.02em",
                lineHeight: 1.2,
                mb: 0.75,
              }}
            >
              {countLabel}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ fontSize: 14, mb: 2.5 }}>
              {arrivalWindow(data.arrivedFrom, data.arrivedTo)}
            </Typography>
            <Stack direction="row" alignItems="baseline" spacing={1.5} sx={{ mb: 1 }}>
              <Typography variant="subtitle1" fontWeight={700}>
                {s.marketingResumeAverageContacts}
              </Typography>
              <Typography
                component="p"
                sx={{ fontSize: 32, fontWeight: 700, lineHeight: 1, letterSpacing: "-0.03em" }}
              >
                {data.averageContacts}
              </Typography>
            </Stack>
            <CustomerMarketingResumeCallMixCP
              customerCount={data.customerCount}
              advisorCalls={data.advisorCalls}
            />
            <CustomerMarketingResumeRankCP
              title={s.journeyFactCampaign}
              rows={data.campaigns}
              unknownCount={data.unknownCampaignCount}
              unknownLabel={s.marketingResumeUnknownCampaign}
              emptyLabel={s.marketingResumeNoCampaigns}
              total={data.customerCount}
            />
            <CustomerMarketingResumeRankCP
              title={s.journeyFactForm}
              rows={data.forms}
              unknownCount={data.unknownFormCount}
              unknownLabel={s.marketingResumeUnknownForm}
              emptyLabel={s.marketingResumeNoForms}
              total={data.customerCount}
            />
          </Box>
        ) : null}
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 1.5 }}>
        <Button onClick={handleClose} sx={{ cursor: "pointer" }}>
          {s.journeyClose}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
