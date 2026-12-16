import React, { useEffect, useMemo, useState } from "react"
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Popover,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material"
import type UserInterface from "../../../app/models/user-interface"
import { useAppDispatch, useAppSelector } from "../../../app/hooks"
import { leadsStrings as s } from "../../../i18n/locales/leads.strings"
import AssignUserAutocompleteCP from "../../customer-v2/components/assign-user-autocomplete.cp"
import { leadAssigneePickerUsers } from "../business-logic/lead-assignee-picker-users"
import { assignLeadAssigneeThunk } from "../slice/leads.slice"
import type { LeadListItem } from "../types/leads.types"

type Props = {
  lead: LeadListItem
  users: UserInterface[]
}

function userDisplayName(user: UserInterface | undefined, fallback: string): string {
  if (!user) {
    return fallback
  }
  return `${user.name ?? ""} ${user.lastName ?? ""}`.trim() || fallback
}

/**
 * Click-to-edit Asesor cell: popover picker writes customer.assignedTo.
 */
export default function LeadsAssigneeCellCP({ lead, users }: Props): React.ReactElement {
  const dispatch = useAppDispatch()
  const assigningId = useAppSelector((state) => state.leads.assigningId)
  const actionError = useAppSelector((state) => state.leads.actionError)
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null)
  const [draftUserId, setDraftUserId] = useState(lead.assignedTo ?? "")
  const [localError, setLocalError] = useState<string | null>(null)
  const open = Boolean(anchorEl)
  const saving = assigningId === lead.id
  const assignedUser = users.find((user) => user._id === lead.assignedTo)
  const pickerUsers = useMemo(
    () => leadAssigneePickerUsers(users, lead.assignedTo),
    [users, lead.assignedTo]
  )

  useEffect(() => {
    setDraftUserId(lead.assignedTo ?? "")
  }, [lead.assignedTo, lead.id])

  const handleOpen = (event: React.MouseEvent<HTMLElement>): void => {
    setAnchorEl(event.currentTarget)
    setDraftUserId(lead.assignedTo ?? "")
    setLocalError(null)
  }

  const handleClose = (): void => {
    if (!saving) {
      setAnchorEl(null)
      setLocalError(null)
    }
  }

  const handleSave = async (): Promise<void> => {
    setLocalError(null)
    const result = await dispatch(
      assignLeadAssigneeThunk({
        customerId: lead.id,
        assignedTo: draftUserId,
      })
    )
    if (assignLeadAssigneeThunk.fulfilled.match(result)) {
      setAnchorEl(null)
      return
    }
    const message =
      typeof result.payload === "string" ? result.payload : actionError ?? s.assignError
    setLocalError(message)
  }

  const assignedLabel = userDisplayName(assignedUser, lead.assignedTo ?? s.unassigned)
  const trigger = lead.assignedTo ? (
    <Tooltip
      title={assignedUser?.email?.trim() ? assignedUser.email : s.assignNoEmail}
      placement="top"
      enterDelay={400}
    >
      <Chip
        label={assignedLabel}
        size="small"
        variant="outlined"
        onClick={handleOpen}
        aria-label={s.assignAria}
        disabled={saving}
        sx={{
          cursor: "pointer",
          maxWidth: 220,
          "& .MuiChip-label": { overflow: "hidden", textOverflow: "ellipsis" },
        }}
      />
    </Tooltip>
  ) : (
    <Tooltip title={s.unassignedHint} placement="top" enterDelay={400}>
      <Typography
        component="button"
        type="button"
        variant="body2"
        color="text.disabled"
        aria-label={s.assignAria}
        disabled={saving}
        onClick={handleOpen}
        sx={{
          cursor: "pointer",
          border: "none",
          background: "none",
          p: 0,
          font: "inherit",
          textAlign: "left",
          textDecoration: "underline",
        }}
      >
        {s.unassigned}
      </Typography>
    </Tooltip>
  )

  return (
    <>
      <Box component="span" sx={{ display: "inline-block" }}>
        {trigger}
      </Box>
      <Popover
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
        transformOrigin={{ vertical: "top", horizontal: "left" }}
        slotProps={{
          paper: { sx: { p: 2, minWidth: 320, maxWidth: 420 } },
        }}
      >
        <Stack spacing={2}>
          <Typography variant="subtitle2" fontWeight={600}>
            {s.assignTitle}
          </Typography>
          <AssignUserAutocompleteCP
            users={pickerUsers}
            value={draftUserId}
            onChange={setDraftUserId}
            disabled={saving}
            label={s.assignSearch}
            size="small"
          />
          {localError ? (
            <Typography variant="caption" color="error" role="alert">
              {localError}
            </Typography>
          ) : null}
          <Stack direction="row" spacing={1} justifyContent="flex-end">
            <Button size="small" onClick={handleClose} disabled={saving} sx={{ cursor: "pointer" }}>
              {s.cancel}
            </Button>
            <Button
              size="small"
              variant="contained"
              onClick={() => void handleSave()}
              disabled={saving}
              sx={{ cursor: "pointer", minWidth: 100 }}
            >
              {saving ? <CircularProgress size={20} color="inherit" /> : s.assignSave}
            </Button>
          </Stack>
        </Stack>
      </Popover>
    </>
  )
}
