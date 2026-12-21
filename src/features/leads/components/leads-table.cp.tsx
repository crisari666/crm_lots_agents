import React, { useEffect, useState } from "react"
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  FormControl,
  IconButton,
  InputLabel,
  Link as MuiLink,
  MenuItem,
  Paper,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Tooltip,
  Typography,
} from "@mui/material"
import {
  ChatBubbleOutline,
  HistoryOutlined,
  PersonAddAlt1,
  PersonOutline,
  PhoneInTalk,
} from "@mui/icons-material"
import ProjectChipsCP from "../../../app/components/project-chips.cp"
import TableColumnPickerCP, {
  type TableColumnPickerOption,
} from "../../../app/components/table-column-picker.cp"
import { useTableColumnVisibility } from "../../../app/hooks/use-table-column-visibility"
import { useAppDispatch, useAppSelector } from "../../../app/hooks"
import { leadsStrings as s } from "../../../i18n/locales/leads.strings"
import { fetchUsersThunk } from "../../users-list/slice/user-list.slice"
import { fetchCustomerAdminDetailThunk } from "../../customer-v2/redux/customer-v2.slice"
import CustomerDetailDialogCP from "../../customer-v2/components/customer-detail-dialog.cp"
import { openLeadVoiceSessionThunk } from "../../lead-voice-calls/slice/lead-voice-calls.slice"
import { openLeadJourneyThunk } from "../lead-journey/slice/lead-journey.slice"
import { canConvertLead } from "../business-logic/can-convert-lead"
import {
  hasDialableLeadPhone,
  isLeadVoiceCallBlocked,
} from "../business-logic/can-start-lead-voice-call"
import {
  clearLeadsNoticeAct,
  convertLeadThunk,
  fetchLeadsThunk,
  setLeadsPageAct,
  startLeadVoiceCallThunk,
} from "../slice/leads.slice"
import type { LeadListItem } from "../types/leads.types"
import LeadsAssigneeCellCP from "./leads-assignee-cell.cp"
import LeadsDetailStripCP from "./leads-detail-strip.cp"
import LeadsSourceChipCP from "./leads-source-chip.cp"

function displayName(item: LeadListItem): string {
  return `${item.name} ${item.lastName}`.trim() || item.phone
}

const COLUMN_VISIBILITY_STORAGE_KEY = "crm.leads.columnVisibility.v1"

const LEADS_COLUMN_OPTIONS: readonly TableColumnPickerOption[] = [
  { id: "name", label: s.colName },
  { id: "phone", label: s.colPhone },
  { id: "sources", label: s.colSources },
  { id: "form", label: s.colForm },
  { id: "lifecycle", label: s.colLifecycle },
  { id: "assignee", label: s.colAssignee },
  { id: "score", label: s.colScore },
  { id: "created", label: s.colCreated },
  { id: "project", label: s.colProject },
  { id: "actions", label: s.colActions, locked: true },
]

const LEADS_DEFAULT_VISIBILITY = Object.fromEntries(
  LEADS_COLUMN_OPTIONS.map((column) => [column.id, true])
) as Record<string, boolean>

export default function LeadsTableCP(): React.ReactElement {
  const dispatch = useAppDispatch()
  const items = useAppSelector((state) => state.leads.items)
  const total = useAppSelector((state) => state.leads.total)
  const page = useAppSelector((state) => state.leads.page)
  const limit = useAppSelector((state) => state.leads.limit)
  const loading = useAppSelector((state) => state.leads.loading)
  const error = useAppSelector((state) => state.leads.error)
  const convertingId = useAppSelector((state) => state.leads.convertingId)
  const callingId = useAppSelector((state) => state.leads.callingId)
  const actionError = useAppSelector((state) => state.leads.actionError)
  const dialogOpen = useAppSelector((state) => state.customerV2.dialogOpen)
  const users = useAppSelector((state) =>
    state.users.usersOriginal.length > 0 ? state.users.usersOriginal : state.users.users
  )
  const gotUsers = useAppSelector((state) => state.users.gotUsers)
  const [convertTarget, setConvertTarget] = useState<LeadListItem | null>(null)
  const [voiceCallTarget, setVoiceCallTarget] = useState<LeadListItem | null>(null)
  const [assignToUserId, setAssignToUserId] = useState("")
  const [detailLead, setDetailLead] = useState<LeadListItem | null>(null)
  const { visibility, isVisible, setColumnVisible, visibleCount } = useTableColumnVisibility({
    storageKey: COLUMN_VISIBILITY_STORAGE_KEY,
    defaultVisibility: LEADS_DEFAULT_VISIBILITY,
    lockedIds: ["actions"],
  })

  useEffect(() => {
    if (!gotUsers) {
      void dispatch(fetchUsersThunk({ enable: true }))
    }
  }, [dispatch, gotUsers])

  useEffect(() => {
    if (!dialogOpen) {
      setDetailLead(null)
    }
  }, [dialogOpen])

  const openDetail = (item: LeadListItem): void => {
    setDetailLead(item)
    void dispatch(fetchCustomerAdminDetailThunk(item.id))
  }

  const openConversation = (item: LeadListItem): void => {
    const sessionId = item.leadSession?.sessionId?.trim()
    if (!sessionId) {
      return
    }
    void dispatch(openLeadVoiceSessionThunk({ sessionId, channel: "whatsapp" }))
  }

  const openConvert = (item: LeadListItem): void => {
    setConvertTarget(item)
    setAssignToUserId(item.assignedTo ?? "")
  }

  const confirmConvert = async (): Promise<void> => {
    if (!convertTarget) return
    const customerId = convertTarget.id
    const result = await dispatch(
      convertLeadThunk({
        customerId,
        ...(assignToUserId.trim() ? { assignToUserId: assignToUserId.trim() } : {}),
      })
    )
    setConvertTarget(null)
    setAssignToUserId("")
    if (convertLeadThunk.fulfilled.match(result)) {
      if (detailLead?.id === customerId) {
        setDetailLead(result.payload)
      }
      void dispatch(fetchLeadsThunk())
    }
  }

  const confirmVoiceCall = async (): Promise<void> => {
    if (!voiceCallTarget) return
    const result = await dispatch(startLeadVoiceCallThunk(voiceCallTarget.id))
    if (startLeadVoiceCallThunk.fulfilled.match(result)) {
      setVoiceCallTarget(null)
    }
  }

  const liveDetailLead =
    detailLead == null ? null : items.find((item) => item.id === detailLead.id) ?? detailLead

  if (loading && items.length === 0) {
    return (
      <Box display="flex" justifyContent="center" py={6}>
        <CircularProgress />
      </Box>
    )
  }

  if (error) {
    return (
      <Alert
        severity="error"
        action={
          <Button color="inherit" size="small" onClick={() => void dispatch(fetchLeadsThunk())}>
            {s.refresh}
          </Button>
        }
      >
        {error}
      </Alert>
    )
  }

  if (items.length === 0) {
    return (
      <Paper variant="outlined" sx={{ p: 4, textAlign: "center" }}>
        <Typography variant="h6" gutterBottom>
          {s.emptyTitle}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {s.emptyHint}
        </Typography>
      </Paper>
    )
  }

  return (
    <>
      <Paper variant="outlined">
        <Box sx={{ px: 2, py: 1, display: "flex", justifyContent: "flex-end" }}>
          <TableColumnPickerCP
            columns={LEADS_COLUMN_OPTIONS}
            visibility={visibility}
            onChange={setColumnVisible}
            menuLabel={s.columnsMenu}
          />
        </Box>
        <TableContainer sx={{ overflowX: "auto" }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                {isVisible("name") ? <TableCell>{s.colName}</TableCell> : null}
                {isVisible("phone") ? <TableCell>{s.colPhone}</TableCell> : null}
                {isVisible("sources") ? <TableCell>{s.colSources}</TableCell> : null}
                {isVisible("form") ? <TableCell>{s.colForm}</TableCell> : null}
                {isVisible("lifecycle") ? <TableCell>{s.colLifecycle}</TableCell> : null}
                {isVisible("assignee") ? <TableCell>{s.colAssignee}</TableCell> : null}
                {isVisible("project") ? <TableCell>{s.colProject}</TableCell> : null}
                {isVisible("score") ? <TableCell>{s.colScore}</TableCell> : null}
                {isVisible("created") ? <TableCell>{s.colCreated}</TableCell> : null}
                <TableCell align="right">{s.colActions}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {items.map((item) => (
                <TableRow key={item.id} hover>
                  {isVisible("name") ? (
                    <TableCell>
                      <MuiLink
                        component="button"
                        type="button"
                        onClick={() => openDetail(item)}
                        sx={{ cursor: "pointer", fontWeight: 600 }}
                      >
                        {displayName(item)}
                      </MuiLink>
                    </TableCell>
                  ) : null}
                  {isVisible("phone") ? <TableCell>{item.phone}</TableCell> : null}
                  {isVisible("sources") ? (
                    <TableCell>
                      <Box>
                        {item.leadSources.map((source) => (
                          <LeadsSourceChipCP key={source} source={source} />
                        ))}
                      </Box>
                    </TableCell>
                  ) : null}
                  {isVisible("form") ? (
                    <TableCell>
                      <Typography
                        variant="caption"
                        color={item.metaFormName ? "text.primary" : "text.secondary"}
                        sx={{ display: "block", lineHeight: 1.3 }}
                      >
                        {item.metaFormName?.trim() || s.formUnknown}
                      </Typography>
                    </TableCell>
                  ) : null}
                  {isVisible("lifecycle") ? (
                    <TableCell>
                      <Chip
                        size="small"
                        label={item.isPromoted ? s.lifecycleCustomer : s.lifecycleLead}
                        color={item.isPromoted ? "success" : "warning"}
                      />
                    </TableCell>
                  ) : null}
                  {isVisible("assignee") ? (
                    <TableCell>
                      <LeadsAssigneeCellCP lead={item} users={users} />
                    </TableCell>
                  ) : null}
                  {isVisible("project") ? (
                    <TableCell>
                      <ProjectChipsCP
                        projectIds={(item.interestedProjects ?? []).map((entry) => entry.projectId)}
                      />
                    </TableCell>
                  ) : null}
                  {isVisible("score") ? (
                    <TableCell>
                      {item.leadSession?.score !== undefined ? `${item.leadSession.score}` : "—"}
                    </TableCell>
                  ) : null}
                  {isVisible("created") ? (
                    <TableCell>
                      {new Date(item.createdAt).toLocaleString("es-CO", {
                        dateStyle: "short",
                        timeStyle: "short",
                      })}
                    </TableCell>
                  ) : null}
                  <TableCell align="right">
                    <Stack direction="row" spacing={0.25} justifyContent="flex-end" alignItems="center">
                      <Tooltip title={s.openDetail}>
                        <IconButton
                          size="small"
                          aria-label={s.openDetail}
                          onClick={() => openDetail(item)}
                          sx={{ cursor: "pointer" }}
                        >
                          <PersonOutline fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title={s.journeyOpen}>
                        <IconButton
                          size="small"
                          aria-label={s.journeyOpen}
                          onClick={() =>
                            void dispatch(
                              openLeadJourneyThunk({
                                customerId: item.id,
                                sessionId: item.leadSession?.sessionId,
                              })
                            )
                          }
                          sx={{ cursor: "pointer" }}
                        >
                          <HistoryOutlined fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      {item.leadSession?.sessionId ? (
                        <Tooltip title={s.openSession}>
                          <IconButton
                            size="small"
                            aria-label={s.openSession}
                            onClick={() => openConversation(item)}
                            sx={{ cursor: "pointer" }}
                          >
                            <ChatBubbleOutline fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      ) : null}
                      {hasDialableLeadPhone(item) ? (
                        <Tooltip
                          title={
                            isLeadVoiceCallBlocked(item)
                              ? s.startVoiceBlocked
                              : s.startVoiceAction
                          }
                        >
                          <span>
                            <IconButton
                              size="small"
                              color="success"
                              aria-label={s.startVoiceAction}
                              disabled={
                                callingId === item.id || isLeadVoiceCallBlocked(item)
                              }
                              onClick={() => {
                                dispatch(clearLeadsNoticeAct())
                                setVoiceCallTarget(item)
                              }}
                              sx={{ cursor: "pointer" }}
                            >
                              <PhoneInTalk fontSize="small" />
                            </IconButton>
                          </span>
                        </Tooltip>
                      ) : null}
                      {canConvertLead(item) ? (
                        <Tooltip title={s.convert}>
                          <span>
                            <IconButton
                              size="small"
                              color="primary"
                              aria-label={s.convert}
                              disabled={convertingId === item.id}
                              onClick={() => openConvert(item)}
                              sx={{ cursor: "pointer" }}
                            >
                              <PersonAddAlt1 fontSize="small" />
                            </IconButton>
                          </span>
                        </Tooltip>
                      ) : item.isPromoted ? (
                        <Tooltip title={s.promoted}>
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{ px: 0.5, whiteSpace: "nowrap" }}
                          >
                            {s.promoted}
                          </Typography>
                        </Tooltip>
                      ) : null}
                    </Stack>
                  </TableCell>
                </TableRow>
              ))}
              {items.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={visibleCount} align="center">
                    {s.emptyTitle}
                  </TableCell>
                </TableRow>
              ) : null}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
      <TablePagination
        component="div"
        count={total}
        page={page}
        onPageChange={(_event, nextPage) => {
          dispatch(setLeadsPageAct(nextPage))
          void dispatch(fetchLeadsThunk())
        }}
        rowsPerPage={limit}
        rowsPerPageOptions={[limit]}
      />
      <CustomerDetailDialogCP
        leadStrip={
          liveDetailLead ? (
            <LeadsDetailStripCP
              lead={liveDetailLead}
              users={users}
              converting={convertingId === liveDetailLead.id}
              calling={callingId === liveDetailLead.id}
              onConvert={() => openConvert(liveDetailLead)}
              onStartVoiceCall={() => {
                dispatch(clearLeadsNoticeAct())
                setVoiceCallTarget(liveDetailLead)
              }}
            />
          ) : undefined
        }
      />
      <Dialog open={convertTarget !== null} onClose={() => setConvertTarget(null)}>
        <DialogTitle>{s.convertConfirmTitle}</DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ mb: 2 }}>{s.convertConfirmBody}</DialogContentText>
          <FormControl fullWidth size="small">
            <InputLabel id="leads-convert-assign-label">{s.assignOptional}</InputLabel>
            <Select
              labelId="leads-convert-assign-label"
              label={s.assignOptional}
              value={assignToUserId}
              onChange={(event) => setAssignToUserId(String(event.target.value))}
            >
              <MenuItem value="">{s.unassigned}</MenuItem>
              {users.map((user) => (
                <MenuItem key={user._id} value={user._id}>
                  {`${user.name ?? ""} ${user.lastName ?? ""}`.trim() || user._id}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConvertTarget(null)}>{s.cancel}</Button>
          <Button variant="contained" onClick={() => void confirmConvert()} sx={{ cursor: "pointer" }}>
            {s.convert}
          </Button>
        </DialogActions>
      </Dialog>
      <Dialog
        open={voiceCallTarget !== null}
        onClose={callingId ? undefined : () => setVoiceCallTarget(null)}
      >
        <DialogTitle>{s.startVoiceTitle}</DialogTitle>
        <DialogContent>
          {actionError && voiceCallTarget ? (
            <Alert severity="error" sx={{ mb: 2 }}>
              {actionError}
            </Alert>
          ) : null}
          <DialogContentText>{s.startVoiceBody}</DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setVoiceCallTarget(null)} disabled={Boolean(callingId)}>
            {s.cancel}
          </Button>
          <Button
            variant="contained"
            color="success"
            disabled={Boolean(callingId)}
            onClick={() => void confirmVoiceCall()}
            sx={{ cursor: "pointer" }}
          >
            {s.startVoiceConfirm}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}
