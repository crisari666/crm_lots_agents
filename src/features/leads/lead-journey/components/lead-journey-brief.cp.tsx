import { Box, Chip, Stack, Typography } from "@mui/material"
import { leadsStrings as s } from "../../../../i18n/locales/leads.strings"
import { formatJourneyWhen } from "../business-logic/group-journey-events-by-day"
import type {
  LeadJourneyAdvisorCall,
  LeadJourneyBrief,
  LeadJourneySale,
} from "../types/lead-journey.types"
import LeadJourneyAccordionCP from "./lead-journey-accordion.cp"
import LeadJourneyFactRowCP from "./lead-journey-fact-row.cp"
import LeadJourneyFormAnswersCP from "./lead-journey-form-answers.cp"

type Props = {
  brief: LeadJourneyBrief
}

function sourceLabel(sources: readonly string[]): string {
  return sources.map((source) => s.sources[source] ?? source).join(", ")
}

function lotChipLabel(sale: LeadJourneySale): string {
  const lot = (sale.lotNumber ?? "").trim()
  if (sale.reservationStatus === "pending") {
    return lot ? s.journeySalePendingLot(lot) : s.journeySaleLotUnknown
  }
  return lot ? s.journeySaleLot(lot) : s.journeySaleLotUnknown
}

function advisorCallStatusLabel(status: LeadJourneyAdvisorCall["status"]): string {
  if (status === "done") {
    return s.journeyAdvisorCallDone
  }
  if (status === "pending") {
    return s.journeyAdvisorCallPending
  }
  return ""
}

function advisorCallValue(call: LeadJourneyAdvisorCall): string {
  if (!call.status) {
    return s.journeyAdvisorCallNone
  }
  if (!call.scheduled || call.status === "cancelled") {
    return s.journeyAdvisorCallCancelled
  }
  const when = call.scheduledAt ? formatJourneyWhen(call.scheduledAt) : ""
  const status = advisorCallStatusLabel(call.status)
  const parts = [
    when ? s.journeyAdvisorCallWhen(when, status) : status,
    call.advisorName?.trim() ?? "",
    call.source === "lead_conversation"
      ? s.journeyAdvisorCallBot
      : call.source === "manual"
        ? s.journeyAdvisorCallManual
        : "",
  ].filter((part) => part.length > 0)
  return parts.join(" · ")
}

/** Marketing brief: campaign headline, then origin, call, contacts, and form accordions. */
export default function LeadJourneyBriefCP({ brief }: Props) {
  const campaignName = brief.origin.campaignName?.trim() ?? ""
  const headline = campaignName || sourceLabel(brief.origin.leadSources) || s.journeyCampaignFallback
  const createdDiffers =
    Boolean(brief.customerCreatedAt) && brief.customerCreatedAt !== brief.arrivedAt
  const advisorCall = brief.advisorCall ?? { scheduled: false }
  const hasOriginFacts = Boolean(
    brief.origin.adName ||
      brief.origin.formName ||
      (brief.origin.leadSources.length > 0 && campaignName) ||
      brief.origin.platform
  )
  return (
    <Box sx={{ mb: 1 }}>
      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mb: 1.5 }}>
        {brief.sale.converted ? (
          <Chip
            size="small"
            label={s.journeySaleConverted}
            sx={{ bgcolor: "primary.main", color: "primary.contrastText", fontWeight: 600 }}
          />
        ) : null}
        {brief.sale.lotReserved ? (
          <Chip
            size="small"
            label={lotChipLabel(brief.sale)}
            sx={{ bgcolor: "primary.main", color: "primary.contrastText", fontWeight: 600 }}
          />
        ) : null}
      </Stack>
      <Typography
        component="h2"
        sx={{
          color: "text.primary",
          fontWeight: 700,
          fontSize: { xs: 22, sm: 26 },
          letterSpacing: "-0.02em",
          lineHeight: 1.2,
          mb: 0.75,
        }}
      >
        {headline}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ fontSize: 14, mb: createdDiffers ? 0.25 : 2 }}>
        {s.journeyArrivedWhen(formatJourneyWhen(brief.arrivedAt))}
      </Typography>
      {createdDiffers && brief.customerCreatedAt ? (
        <Typography variant="body2" color="text.secondary" sx={{ fontSize: 14, mb: 2 }}>
          {s.journeyCreatedWhen(formatJourneyWhen(brief.customerCreatedAt))}
        </Typography>
      ) : null}
      <LeadJourneyAccordionCP id="origin" title={s.journeySectionOrigin}>
        {hasOriginFacts ? (
          <>
            {brief.origin.adName ? (
              <LeadJourneyFactRowCP label={s.journeyFactAd} value={brief.origin.adName} />
            ) : null}
            {brief.origin.formName ? (
              <LeadJourneyFactRowCP label={s.journeyFactForm} value={brief.origin.formName} />
            ) : null}
            {brief.origin.leadSources.length > 0 && campaignName ? (
              <LeadJourneyFactRowCP
                label={s.journeyFactSource}
                value={sourceLabel(brief.origin.leadSources)}
              />
            ) : null}
            {brief.origin.platform ? (
              <LeadJourneyFactRowCP label={s.journeyFactPlatform} value={brief.origin.platform} />
            ) : null}
          </>
        ) : (
          <Typography variant="body2" color="text.secondary" sx={{ fontSize: 14 }}>
            {s.journeyCampaignFallback}
          </Typography>
        )}
      </LeadJourneyAccordionCP>
      <LeadJourneyAccordionCP id="advisor-call" title={s.journeySectionAdvisorCall}>
        <LeadJourneyFactRowCP
          label={s.journeyFactAdvisorCall}
          value={advisorCallValue(advisorCall)}
        />
      </LeadJourneyAccordionCP>
      <LeadJourneyAccordionCP id="contacts" title={s.journeySectionContacts}>
        <Stack direction="row" alignItems="baseline" spacing={1.5} sx={{ mb: 1 }}>
          <Typography
            component="p"
            sx={{ fontSize: 32, fontWeight: 700, lineHeight: 1, letterSpacing: "-0.03em" }}
          >
            {brief.contacts.total}
          </Typography>
        </Stack>
        <LeadJourneyFactRowCP
          label={s.journeyContactAiWhatsapp}
          value={String(brief.contacts.aiWhatsappOutbound)}
        />
        <LeadJourneyFactRowCP
          label={s.journeyContactAiVoice}
          value={String(brief.contacts.aiVoiceAttempts)}
        />
        <LeadJourneyFactRowCP
          label={s.journeyContactHumanWhatsapp}
          value={String(brief.contacts.humanWhatsapp)}
        />
        <LeadJourneyFactRowCP
          label={s.journeyContactHumanCalls}
          value={String(brief.contacts.humanCalls)}
        />
        <LeadJourneyFactRowCP
          label={s.journeyContactTemplates}
          value={String(brief.contacts.marketingTemplates)}
        />
        {brief.contacts.lastContactAt ? (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1, fontSize: 14 }}>
            {s.journeyLastContact(formatJourneyWhen(brief.contacts.lastContactAt))}
          </Typography>
        ) : null}
      </LeadJourneyAccordionCP>
      <LeadJourneyAccordionCP id="form" title={s.journeySectionForm}>
        <LeadJourneyFormAnswersCP answers={brief.formAnswers} hideTitle />
      </LeadJourneyAccordionCP>
    </Box>
  )
}
