import { useEffect, useMemo, useState } from "react"
import {
  Alert,
  Autocomplete,
  Button,
  Stack,
  TextField,
  Typography,
} from "@mui/material"
import { useAppDispatch, useAppSelector } from "../../../../app/hooks"
import { customerMetaCapiStrings as s } from "../../../../i18n/locales/customer-meta-capi.strings"
import { fetchProjectsThunk } from "../../../project/slice/projects.slice"
import type {
  CustomerAdminInterestedProject,
  MetaCapiStepEvent,
} from "../../services/customers-ms.service"
import {
  clearCustomerMetaCapiStatusAct,
  sendCustomerMetaCapiEventThunk,
} from "../../redux/customer-meta-capi.slice"

type PurchaseProjectOption = {
  _id: string
  title: string
}

type CustomerMetaCapiTabProps = {
  customerId: string
  interestedProjects: CustomerAdminInterestedProject[]
}

const STEP_EVENTS: readonly {
  eventName: Exclude<MetaCapiStepEvent, "Purchase">
  label: string
}[] = [
  { eventName: "Lead", label: s.sendLead },
  { eventName: "Contact", label: s.sendContact },
  { eventName: "Schedule", label: s.sendSchedule },
]

export default function CustomerMetaCapiTabCP({
  customerId,
  interestedProjects,
}: CustomerMetaCapiTabProps) {
  const dispatch = useAppDispatch()
  const sending = useAppSelector((state) => state.customerMetaCapi.sending)
  const sendError = useAppSelector((state) => state.customerMetaCapi.sendError)
  const lastSent = useAppSelector((state) => state.customerMetaCapi.lastSent)
  const projects = useAppSelector((state) => state.projects.projects)
  const projectsLoading = useAppSelector((state) => state.projects.isLoading)
  const [purchaseProjectId, setPurchaseProjectId] = useState("")
  const interestedIds = useMemo(
    () =>
      interestedProjects
        .map((row) => row.projectId.trim())
        .filter((projectId) => projectId !== ""),
    [interestedProjects]
  )
  const purchaseOptions = useMemo(
    () =>
      interestedIds.map((projectId) => {
        const match = projects.find((project) => project._id === projectId)
        return match ?? { _id: projectId, title: projectId }
      }),
    [projects, interestedIds]
  )
  const selectedPurchase: PurchaseProjectOption | undefined = purchaseOptions.find(
    (project) => project._id === purchaseProjectId
  )

  useEffect(() => {
    dispatch(clearCustomerMetaCapiStatusAct())
    setPurchaseProjectId("")
  }, [customerId, dispatch])

  useEffect(() => {
    if (projects.length === 0 && !projectsLoading) {
      void dispatch(fetchProjectsThunk())
    }
  }, [dispatch, projects.length, projectsLoading])

  const handleSend = (eventName: MetaCapiStepEvent): void => {
    if (customerId.trim() === "" || sending) {
      return
    }
    if (eventName === "Purchase" && purchaseProjectId.trim() === "") {
      return
    }
    void dispatch(
      sendCustomerMetaCapiEventThunk({
        customerId,
        body:
          eventName === "Purchase"
            ? { eventName, projectId: purchaseProjectId.trim() }
            : { eventName },
      })
    )
  }

  return (
    <Stack spacing={1.5}>
      <Typography variant="body2" color="text.secondary">
        {s.intro}
      </Typography>
      <Stack direction={{ xs: "column", sm: "row" }} spacing={1} flexWrap="wrap">
        {STEP_EVENTS.map((row) => (
          <Button
            key={row.eventName}
            variant="outlined"
            size="small"
            disabled={sending}
            onClick={() => handleSend(row.eventName)}
            sx={{ cursor: sending ? "default" : "pointer", textTransform: "none" }}
          >
            {sending ? s.sending : row.label}
          </Button>
        ))}
      </Stack>
      {interestedIds.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          {s.noInterestedProjects}
        </Typography>
      ) : (
        <Stack direction={{ xs: "column", sm: "row" }} spacing={1} alignItems="flex-start">
          <Autocomplete
            size="small"
            sx={{ minWidth: { xs: "100%", sm: 260 } }}
            options={purchaseOptions}
            value={selectedPurchase ?? null}
            loading={projectsLoading}
            disabled={sending}
            onChange={(_, option) => setPurchaseProjectId(option?._id ?? "")}
            getOptionLabel={(option) => option.title}
            isOptionEqualToValue={(a, b) => a._id === b._id}
            renderInput={(params) => (
              <TextField {...params} label={s.purchaseProject} />
            )}
          />
          <Button
            variant="contained"
            size="small"
            disabled={sending || purchaseProjectId.trim() === ""}
            onClick={() => handleSend("Purchase")}
            sx={{
              cursor:
                sending || purchaseProjectId.trim() === "" ? "default" : "pointer",
              textTransform: "none",
            }}
          >
            {sending ? s.sending : s.sendPurchase}
          </Button>
        </Stack>
      )}
      {sendError ? <Alert severity="error">{sendError}</Alert> : null}
      {lastSent !== null && lastSent.customerId === customerId ? (
        <Alert severity="success">
          {s.success} {lastSent.eventName}
        </Alert>
      ) : null}
    </Stack>
  )
}
