import React, { useCallback, useEffect, useState } from "react"
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Tab,
  Tabs,
  Typography,
} from "@mui/material"
import { Close as CloseIcon, HistoryOutlined as HistoryOutlinedIcon } from "@mui/icons-material"
import { useAppDispatch, useAppSelector } from "../../../app/hooks"
import type { CustomerAdminDetail, UpdateCustomerAdminBody } from "../services/customers-ms.service"
import {
  closeCustomerDetailDialogAct,
  fetchCustomerListAdminThunk,
  updateCustomerReferralThunk,
  updateCustomerAdminThunk,
} from "../redux/customer-v2.slice"
import { fetchUsersThunk } from "../../users-list/slice/user-list.slice"
import CustomerCallHistoryTabCP from "./customer-detail/customer-call-history-tab.cp"
import CustomerConversationsTabCP from "./customer-detail/customer-conversations-tab.cp"
import CustomerEventsTabCP from "./customer-detail/customer-events-tab.cp"
import CustomerDetailFormTabCP from "./customer-detail/customer-detail-form-tab.cp"
import CustomerDetailNotesTabCP from "./customer-detail/customer-detail-notes-tab.cp"
import CustomerPaymentTabCP from "./customer-detail/customer-payment-tab.cp"
import CustomerMetaLeadTabCP from "./customer-detail/customer-meta-lead-tab.cp"
import CustomerMetaCapiTabCP from "./customer-detail/customer-meta-capi-tab.cp"
import CustomerCaptureTabCP from "./customer-detail/customer-capture-tab.cp"
import { customerCaptureStrings } from "../../../i18n/locales/customer-capture.strings"
import { customerMetaCapiStrings } from "../../../i18n/locales/customer-meta-capi.strings"
import { leadsStrings } from "../../../i18n/locales/leads.strings"
import LeadJourneyDialogCP from "../../leads/lead-journey/components/lead-journey-dialog.cp"
import { openLeadJourneyThunk } from "../../leads/lead-journey/slice/lead-journey.slice"

type CustomerDetailDialogProps = {
  leadStrip?: React.ReactNode
}

function buildUpdateBody(form: CustomerAdminDetail): UpdateCustomerAdminBody {
  const interestedProjects = form.interestedProjects
    .filter((p) => p.projectId.trim() !== "")
    .map((p) => ({
      projectId: p.projectId.trim(),
      date: p.date,
    }))
  return {
    name: form.name?.trim() || undefined,
    lastName: form.lastName?.trim() || undefined,
    phone: form.phone.trim(),
    whatsapp: form.whatsapp?.trim() || undefined,
    email: form.email?.trim() || undefined,
    documentType: form.documentType,
    document: form.document?.trim() || undefined,
    interestedProjects,
    assignedTo: form.assignedTo ?? "",
    enabled: form.enabled,
    isProspect: form.isProspect ?? false,
  }
}

export default function CustomerDetailDialogCP({ leadStrip }: CustomerDetailDialogProps = {}) {
  const dispatch = useAppDispatch()
  const [tab, setTab] = useState(0)
  const dialogOpen = useAppSelector((s) => s.customerV2.dialogOpen)
  const detailForm = useAppSelector((s) => s.customerV2.detailForm)
  const detailLoading = useAppSelector((s) => s.customerV2.detailLoading)
  const detailSaving = useAppSelector((s) => s.customerV2.detailSaving)
  const detailError = useAppSelector((s) => s.customerV2.detailError)
  const lastListFetchParams = useAppSelector((s) => s.customerV2.lastListFetchParams)
  const users = useAppSelector((s) =>
    s.users.usersOriginal.length > 0 ? s.users.usersOriginal : s.users.users,
  )
  const gotUsers = useAppSelector((s) => s.users.gotUsers)

  useEffect(() => {
    if (!gotUsers) {
      void dispatch(fetchUsersThunk({ enable: true }))
    }
  }, [dispatch, gotUsers])

  const handleClose = useCallback(() => {
    if (!detailSaving) {
      dispatch(closeCustomerDetailDialogAct())
      setTab(0)
    }
  }, [dispatch, detailSaving])

  const handleSave = async () => {
    if (detailForm === null) {
      return
    }
    const body = buildUpdateBody(detailForm)
    const result = await dispatch(
      updateCustomerAdminThunk({ customerId: detailForm.id, body })
    )
    if (updateCustomerAdminThunk.fulfilled.match(result) && lastListFetchParams !== null) {
      void dispatch(fetchCustomerListAdminThunk(lastListFetchParams))
    }
  }

  const handleToggleReferral = async (isReferral: boolean) => {
    if (detailForm === null) {
      return
    }
    const result = await dispatch(
      updateCustomerReferralThunk({ customerId: detailForm.id, isReferral })
    )
    if (updateCustomerReferralThunk.fulfilled.match(result) && lastListFetchParams !== null) {
      void dispatch(fetchCustomerListAdminThunk(lastListFetchParams))
    }
  }

  const form = detailForm

  return (
    <>
    <Dialog open={dialogOpen} onClose={handleClose} maxWidth="md" fullWidth scroll="paper">
      <DialogTitle sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", pr: 1 }}>
        <Typography component="span" variant="h6" fontWeight={600}>
          Detalle del cliente
        </Typography>
        <Box sx={{ display: "flex", alignItems: "center" }}>
          {form ? (
            <Button
              size="small"
              startIcon={<HistoryOutlinedIcon />}
              onClick={() => void dispatch(openLeadJourneyThunk({ customerId: form.id }))}
              sx={{ cursor: "pointer", mr: 0.5, textTransform: "none" }}
            >
              {leadsStrings.journeyOpen}
            </Button>
          ) : null}
          <IconButton aria-label="cerrar" onClick={handleClose} disabled={detailSaving} size="small" sx={{ cursor: "pointer" }}>
            <CloseIcon />
          </IconButton>
        </Box>
      </DialogTitle>
      <DialogContent dividers>
        {detailLoading && (
          <Box display="flex" justifyContent="center" py={4}>
            <CircularProgress />
          </Box>
        )}
        {!detailLoading && detailError && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {detailError}
          </Alert>
        )}
        {!detailLoading && form && (
          <>
            {leadStrip}
            <Tabs
              value={tab}
              onChange={(_, v) => setTab(v)}
              variant="scrollable"
              scrollButtons="auto"
              sx={{ borderBottom: 1, borderColor: "divider", mb: 2 }}
            >
              <Tab label="Cliente" sx={{ cursor: "pointer", textTransform: "none" }} />
              <Tab
                label={customerCaptureStrings.tabLabel}
                sx={{ cursor: "pointer", textTransform: "none" }}
              />
              <Tab label={`Notas (${form.notes.length})`} sx={{ cursor: "pointer", textTransform: "none" }} />
              <Tab label="Llamadas" sx={{ cursor: "pointer", textTransform: "none" }} />
              <Tab label="Conversaciones" sx={{ cursor: "pointer", textTransform: "none" }} />
              <Tab label="Eventos" sx={{ cursor: "pointer", textTransform: "none" }} />
              <Tab label="Pagos" sx={{ cursor: "pointer", textTransform: "none" }} />
              <Tab label="Formulario Meta" sx={{ cursor: "pointer", textTransform: "none" }} />
              <Tab
                label={customerMetaCapiStrings.tabLabel}
                sx={{ cursor: "pointer", textTransform: "none" }}
              />
            </Tabs>
            {tab === 0 && (
              <CustomerDetailFormTabCP
                form={form}
                users={users}
                detailSaving={detailSaving}
                dispatch={dispatch}
                onToggleReferral={handleToggleReferral}
              />
            )}
            {tab === 1 && <CustomerCaptureTabCP customerId={form.id} />}
            {tab === 2 && <CustomerDetailNotesTabCP notes={form.notes} />}
            {tab === 3 && <CustomerCallHistoryTabCP customerId={form.id} />}
            {tab === 4 && <CustomerConversationsTabCP />}
            {tab === 5 && <CustomerEventsTabCP customerId={form.id} />}
            {tab === 6 && (
              <CustomerPaymentTabCP
                customerId={form.id}
                customerName={`${form.name ?? ""} ${form.lastName ?? ""}`.trim()}
              />
            )}
            {tab === 7 && <CustomerMetaLeadTabCP customerId={form.id} />}
            {tab === 8 && (
              <CustomerMetaCapiTabCP
                customerId={form.id}
                interestedProjects={form.interestedProjects}
              />
            )}
          </>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={handleClose} disabled={detailSaving} sx={{ cursor: "pointer" }}>
          Cerrar
        </Button>
        {tab === 0 ? (
          <Button
            variant="contained"
            onClick={() => void handleSave()}
            disabled={detailLoading || detailSaving || form === null}
            sx={{ cursor: "pointer", minWidth: 120 }}
          >
            {detailSaving ? <CircularProgress size={22} color="inherit" /> : "Guardar"}
          </Button>
        ) : null}
      </DialogActions>
    </Dialog>
    <LeadJourneyDialogCP />
    </>
  )
}
