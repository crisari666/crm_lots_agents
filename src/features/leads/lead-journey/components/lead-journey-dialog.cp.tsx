import CloseIcon from "@mui/icons-material/Close"
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Stack,
  Typography,
} from "@mui/material"
import { useAppDispatch, useAppSelector } from "../../../../app/hooks"
import { leadsStrings as s } from "../../../../i18n/locales/leads.strings"
import { fetchCustomerAdminDetailThunk } from "../../../customer-v2/redux/customer-v2.slice"
import { openLeadVoiceSessionThunk } from "../../../lead-voice-calls/slice/lead-voice-calls.slice"
import { formatJourneyElapsed } from "../business-logic/format-journey-elapsed"
import {
  closeLeadJourneyAct,
  fetchLeadJourneyThunk,
} from "../slice/lead-journey.slice"
import LeadJourneyAccordionCP from "./lead-journey-accordion.cp"
import LeadJourneyBriefCP from "./lead-journey-brief.cp"
import LeadJourneyPhaseRailCP from "./lead-journey-phase-rail.cp"
import LeadJourneySkeletonCP from "./lead-journey-skeleton.cp"
import LeadJourneySpineCP from "./lead-journey-spine.cp"

function displayName(name?: string, lastName?: string, phone?: string): string {
  const full = `${name ?? ""} ${lastName ?? ""}`.trim()
  return full || phone || ""
}

/** Marketing brief plus arrival timeline for one displayed customer. */
export default function LeadJourneyDialogCP() {
  const dispatch = useAppDispatch()
  const open = useAppSelector((state) => state.leadJourney.open)
  const loading = useAppSelector((state) => state.leadJourney.loading)
  const error = useAppSelector((state) => state.leadJourney.error)
  const data = useAppSelector((state) => state.leadJourney.data)
  const customerId = useAppSelector((state) => state.leadJourney.customerId)
  const sessionId = useAppSelector((state) => state.leadJourney.sessionId)
  const handleClose = (): void => {
    dispatch(closeLeadJourneyAct())
  }
  const handleOpenDetail = (): void => {
    if (!customerId) {
      return
    }
    dispatch(closeLeadJourneyAct())
    void dispatch(fetchCustomerAdminDetailThunk(customerId))
  }
  const handleOpenSession = (): void => {
    if (!sessionId) {
      return
    }
    dispatch(closeLeadJourneyAct())
    void dispatch(openLeadVoiceSessionThunk({ sessionId, channel: "whatsapp" }))
  }
  return (
    <Dialog
      open={open}
      onClose={handleClose}
      fullWidth
      maxWidth="md"
      scroll="paper"
      aria-labelledby="lead-journey-title"
    >
      <DialogTitle
        id="lead-journey-title"
        sx={{ display: "flex", alignItems: "flex-start", gap: 1, pr: 1 }}
      >
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant="h6" component="span" fontWeight={700}>
            {s.journeyTitle}
          </Typography>
          {data ? (
            <Stack spacing={0.5} sx={{ mt: 0.75 }}>
              <Typography variant="body1" fontWeight={600} noWrap>
                {displayName(data.customer.name, data.customer.lastName, data.customer.phone)}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ fontSize: 14 }}>
                {data.customer.phone}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ fontSize: 14 }}>
                {s.journeyArrivedAgo(formatJourneyElapsed(data.elapsedMs))}
              </Typography>
            </Stack>
          ) : null}
        </Box>
        <IconButton aria-label={s.journeyClose} onClick={handleClose} sx={{ cursor: "pointer" }}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers>
        {loading && !data ? <LeadJourneySkeletonCP /> : null}
        {error ? (
          <Alert
            severity="error"
            action={
              customerId ? (
                <Button
                  color="inherit"
                  size="small"
                  onClick={() => void dispatch(fetchLeadJourneyThunk(customerId))}
                  sx={{ cursor: "pointer" }}
                >
                  {s.journeyRetry}
                </Button>
              ) : undefined
            }
          >
            {error}
          </Alert>
        ) : null}
        {data ? (
          <>
            {data.brief ? <LeadJourneyBriefCP brief={data.brief} /> : null}
            <LeadJourneyAccordionCP
              id="history"
              title={s.journeySectionHistory}
              defaultExpanded={false}
            >
              <LeadJourneyPhaseRailCP currentPhase={data.currentPhase} />
              <LeadJourneySpineCP
                events={data.events}
                pending={data.pending}
                arrivedAt={data.arrivedAt}
              />
            </LeadJourneyAccordionCP>
          </>
        ) : null}
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 1.5 }}>
        <Button onClick={handleClose} sx={{ cursor: "pointer" }}>
          {s.journeyClose}
        </Button>
        {sessionId ? (
          <Button onClick={handleOpenSession} sx={{ cursor: "pointer" }}>
            {s.journeyOpenSession}
          </Button>
        ) : null}
        <Button variant="contained" onClick={handleOpenDetail} sx={{ cursor: "pointer" }}>
          {s.journeyOpenDetail}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
