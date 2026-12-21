import React, { useEffect, useMemo, useState } from "react"
import axios from "axios"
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
import UserInterface from "../../../app/models/user-interface"
import { customerListStrings } from "../../../i18n/locales/customer-list.strings"
import type { CustomerAdminListItem } from "../services/customers-ms.service"
import { assignCustomerAssignee } from "../services/customers-ms.service"
import AssignUserAutocompleteCP from "./assign-user-autocomplete.cp"

export type CustomerAssigneeCellCPProps = {
  row: CustomerAdminListItem
  users: UserInterface[]
  assignedUser: UserInterface | null
  lookupReady: boolean
  onAssigneeUpdated: () => void
}

export default function CustomerAssigneeCellCP({
  row,
  users,
  assignedUser,
  lookupReady,
  onAssigneeUpdated,
}: CustomerAssigneeCellCPProps) {
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null)
  const [draftUserId, setDraftUserId] = useState(row.assignedTo ?? "")
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const open = Boolean(anchorEl)
  const isDisabledAssignee = assignedUser?.enable === false

  /** Assignee picker: enabled physical users; keep the current assignee even if disabled or not physical. */
  const usersForAssigneePicker = useMemo(() => {
    const enabledPhysical = users.filter(
      (user) =>
        user._id &&
        user.enable !== false &&
        (user.physical === true || (Boolean(row.assignedTo) && user._id === row.assignedTo)),
    )
    if (
      assignedUser?._id &&
      !enabledPhysical.some((user) => user._id === assignedUser._id)
    ) {
      return [...enabledPhysical, assignedUser]
    }
    return enabledPhysical
  }, [users, row.assignedTo, assignedUser])

  useEffect(() => {
    setDraftUserId(row.assignedTo ?? "")
  }, [row.assignedTo, row.id])

  const handleOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget)
    setDraftUserId(row.assignedTo ?? "")
    setError(null)
  }

  const handleClose = () => {
    if (!saving) {
      setAnchorEl(null)
      setError(null)
    }
  }

  const handleSave = async () => {
    setSaving(true)
    setError(null)
    try {
      await assignCustomerAssignee(row.id, draftUserId)
      onAssigneeUpdated()
      setAnchorEl(null)
    } catch (err: unknown) {
      let message = "No se pudo actualizar el usuario asignado."
      if (axios.isAxiosError(err)) {
        const data = err.response?.data as { message?: string | string[] }
        if (Array.isArray(data?.message)) {
          message = data.message.join(", ")
        } else if (typeof data?.message === "string") {
          message = data.message
        }
      }
      setError(message)
    } finally {
      setSaving(false)
    }
  }

  const assignedDisplayName =
    `${assignedUser?.name ?? ""} ${assignedUser?.lastName ?? ""}`.trim()
  const unresolvedLabel = lookupReady
    ? customerListStrings.assigneeNotFound
    : "—"
  const chipLabel = assignedDisplayName || unresolvedLabel

  const trigger = row.assignedTo ? (
    <Stack spacing={0.25} alignItems="flex-start">
      <Chip
        label={chipLabel}
        size="small"
        variant="outlined"
        onClick={handleOpen}
        sx={{
          cursor: "pointer",
          maxWidth: 220,
          "& .MuiChip-label": { overflow: "hidden", textOverflow: "ellipsis" },
          ...(isDisabledAssignee
            ? {
                borderColor: "error.main",
                color: "error.main",
              }
            : {}),
          ...(!assignedUser && lookupReady
            ? {
                color: "text.secondary",
              }
            : {}),
        }}
      />
      {isDisabledAssignee ? (
        <Typography variant="caption" color="error" sx={{ lineHeight: 1.2 }}>
          {customerListStrings.assigneeDisabled}
        </Typography>
      ) : null}
    </Stack>
  ) : (
    <Tooltip title="Clic para asignar usuario" placement="top" enterDelay={400}>
      <Typography
        component="button"
        type="button"
        variant="body2"
        color="text.disabled"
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
        Sin asignar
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
            Usuario asignado
          </Typography>
          <AssignUserAutocompleteCP
            users={usersForAssigneePicker}
            value={draftUserId}
            onChange={setDraftUserId}
            disabled={saving}
            label="Buscar usuario"
            size="small"
          />
          {error && (
            <Typography variant="caption" color="error">
              {error}
            </Typography>
          )}
          <Stack direction="row" spacing={1} justifyContent="flex-end">
            <Button size="small" onClick={handleClose} disabled={saving} sx={{ cursor: "pointer" }}>
              Cancelar
            </Button>
            <Button
              size="small"
              variant="contained"
              onClick={() => void handleSave()}
              disabled={saving}
              sx={{ cursor: "pointer", minWidth: 100 }}
            >
              {saving ? <CircularProgress size={20} color="inherit" /> : "Guardar"}
            </Button>
          </Stack>
        </Stack>
      </Popover>
    </>
  )
}
