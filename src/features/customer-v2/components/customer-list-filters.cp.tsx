import React, { useMemo } from "react"
import {
  Autocomplete,
  Box,
  Button,
  FormControl,
  InputAdornment,
  InputLabel,
  MenuItem,
  Select,
  type SelectChangeEvent,
  Stack,
  TextField,
  Typography,
} from "@mui/material"
import { Search as SearchIcon } from "@mui/icons-material"
import { DatePicker } from "@mui/x-date-pickers/DatePicker"
import UserInterface from "../../../app/models/user-interface"
import { OfficeInterface } from "../../../app/models/office.inteface"
import type { CustomerStepV2 } from "../../steps-v2/services/customer-steps-v2.service"
import ProjectFilterAutocompleteCP from "../../project/components/project-filter-autocomplete.cp"
import type { FilterFormState } from "../types/filter-form.types"
import AssignUserAutocompleteCP from "./assign-user-autocomplete.cp"

export type CustomerListFiltersCPProps = {
  draft: FilterFormState
  setDraft: React.Dispatch<React.SetStateAction<FilterFormState>>
  loading: boolean
  onSearch: () => void
  users: UserInterface[]
  creatorUsers: UserInterface[]
  steps: CustomerStepV2[]
  showOfficeFilter?: boolean
  offices?: OfficeInterface[]
}

export default function CustomerListFiltersCP({
  draft,
  setDraft,
  loading,
  onSearch,
  users,
  creatorUsers,
  steps,
  showOfficeFilter = false,
  offices = [],
}: CustomerListFiltersCPProps) {
  const clearDateFilters = () => {
    setDraft((prev) => ({ ...prev, createdFrom: null, createdTo: null }))
  }

  const groupOptions = useMemo(() => {
    const names = new Set<string>()
    for (const step of steps) {
      const trimmed = step.group?.trim()
      if (trimmed) {
        names.add(trimmed)
      }
    }
    return Array.from(names).sort((a, b) => a.localeCompare(b))
  }, [steps])

  const stepsForSelect = useMemo(() => {
    const selectedGroup = draft.customerStepGroup.trim()
    if (selectedGroup === "") {
      return steps
    }
    return steps.filter((step) => (step.group?.trim() ?? "") === selectedGroup)
  }, [draft.customerStepGroup, steps])

  const onGroupChange = (e: SelectChangeEvent<string>) => {
    const nextGroup = e.target.value
    setDraft((prev) => {
      const currentStep = steps.find((step) => step.id === prev.customerStepId)
      const stepStillValid =
        nextGroup === "" ||
        (currentStep !== undefined &&
          (currentStep.group?.trim() ?? "") === nextGroup)
      return {
        ...prev,
        customerStepGroup: nextGroup,
        customerStepId: stepStillValid ? prev.customerStepId : "",
      }
    })
  }

  const onStepChange = (e: SelectChangeEvent<string>) => {
    setDraft((prev) => ({ ...prev, customerStepId: e.target.value }))
  }

  const selectedOffice = offices.find((office) => office._id === draft.officeId) ?? null

  return (
    <Box sx={{ p: 2, bgcolor: "grey.50" }}>
      <Stack spacing={2}>
        <Stack
          direction={{ xs: "column", md: "row" }}
          spacing={2}
          alignItems={{ xs: "stretch", md: "center" }}
          justifyContent="space-between"
        >
          <Typography variant="subtitle1" fontWeight={600}>
            Filtros
          </Typography>
          <TextField
            size="small"
            placeholder="Buscar por nombre, email o teléfono…"
            value={draft.search}
            onChange={(e) => setDraft((prev) => ({ ...prev, search: e.target.value }))}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !loading) {
                e.preventDefault()
                onSearch()
              }
            }}
            sx={{ minWidth: { xs: 1, md: 320 }, maxWidth: 480 }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" color="action" />
                </InputAdornment>
              ),
            }}
          />
          <Button
            variant="contained"
            startIcon={<SearchIcon />}
            onClick={onSearch}
            disabled={loading}
            sx={{ cursor: "pointer", alignSelf: { xs: "stretch", md: "center" } }}
          >
            Buscar
          </Button>
        </Stack>

        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={2}
          flexWrap="wrap"
          useFlexGap
          alignItems={{ xs: "stretch", sm: "center" }}
        >
          <DatePicker
            label="Creado desde"
            value={draft.createdFrom}
            onChange={(v) => setDraft((prev) => ({ ...prev, createdFrom: v }))}
            disabled={draft.excludeFecha}
            slotProps={{ textField: { size: "small", sx: { minWidth: 160 } } }}
          />
          <DatePicker
            label="Creado hasta"
            value={draft.createdTo}
            onChange={(v) => setDraft((prev) => ({ ...prev, createdTo: v }))}
            disabled={draft.excludeFecha}
            slotProps={{ textField: { size: "small", sx: { minWidth: 160 } } }}
          />
          {!draft.excludeFecha && (draft.createdFrom || draft.createdTo) ? (
            <Typography
              component="button"
              type="button"
              onClick={clearDateFilters}
              sx={{
                cursor: "pointer",
                border: "none",
                background: "none",
                color: "primary.main",
                textDecoration: "underline",
                fontSize: "0.875rem",
                p: 0,
                alignSelf: "center",
              }}
            >
              Limpiar fechas
            </Typography>
          ) : null}
        </Stack>

        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={2}
          flexWrap="wrap"
          useFlexGap
          alignItems={{ xs: "stretch", sm: "center" }}
        >
          {showOfficeFilter ? (
            <Autocomplete
              size="small"
              sx={{ minWidth: { xs: "100%", sm: 220 } }}
              options={offices}
              value={selectedOffice}
              onChange={(_, option) =>
                setDraft((prev) => ({
                  ...prev,
                  officeId: option?._id ?? "",
                  assignedTo: "",
                  createdBy: "",
                }))
              }
              getOptionLabel={(option) => option.name}
              renderInput={(params) => <TextField {...params} label="Oficina" />}
            />
          ) : null}
          <Box sx={{ minWidth: { xs: "100%", sm: 280 }, flex: { sm: "1 1 280px" } }}>
            <AssignUserAutocompleteCP
              users={users}
              value={draft.unassignedOnly ? "" : draft.assignedTo}
              onChange={(userId) =>
                setDraft((prev) => ({
                  ...prev,
                  assignedTo: userId,
                  ...(userId ? { unassignedOnly: false } : {}),
                }))
              }
              disabled={draft.unassignedOnly}
              label="Usuario asignado"
              size="small"
            />
          </Box>
          <Box sx={{ minWidth: { xs: "100%", sm: 280 }, flex: { sm: "1 1 280px" } }}>
            <AssignUserAutocompleteCP
              users={creatorUsers}
              value={draft.createdBy}
              onChange={(userId) =>
                setDraft((prev) => ({
                  ...prev,
                  createdBy: userId,
                }))
              }
              label="Creador"
              size="small"
            />
          </Box>
          <FormControl size="small" sx={{ minWidth: { xs: "100%", sm: 200 } }}>
            <InputLabel id="customer-v2-step-group-filter-label">Grupo</InputLabel>
            <Select
              labelId="customer-v2-step-group-filter-label"
              label="Grupo"
              value={draft.customerStepGroup}
              onChange={onGroupChange}
              sx={{
                cursor: "pointer",
                transition: "background-color 200ms ease",
              }}
            >
              <MenuItem value="">
                <em>Todos los grupos</em>
              </MenuItem>
              {groupOptions.map((groupName) => (
                <MenuItem key={groupName} value={groupName}>
                  {groupName}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControl size="small" sx={{ minWidth: { xs: "100%", sm: 220 } }}>
            <InputLabel id="customer-v2-step-filter-label">Paso CRM</InputLabel>
            <Select
              labelId="customer-v2-step-filter-label"
              label="Paso CRM"
              value={draft.customerStepId}
              onChange={onStepChange}
              sx={{
                cursor: "pointer",
                transition: "background-color 200ms ease",
              }}
            >
              <MenuItem value="">
                <em>
                  {draft.customerStepGroup.trim() !== ""
                    ? "Todos los pasos del grupo"
                    : "Todos los pasos"}
                </em>
              </MenuItem>
              {stepsForSelect.map((step) => {
                const groupLabel = step.group?.trim()
                const showGroupPrefix =
                  draft.customerStepGroup.trim() === "" && Boolean(groupLabel)
                return (
                  <MenuItem key={step.id} value={step.id}>
                    <Stack direction="row" alignItems="center" spacing={1} sx={{ py: 0.25 }}>
                      {step.color?.trim() ? (
                        <Box
                          component="span"
                          sx={{
                            width: 10,
                            height: 10,
                            borderRadius: "50%",
                            bgcolor: step.color,
                            flexShrink: 0,
                            border: 1,
                            borderColor: "divider",
                          }}
                        />
                      ) : (
                        <Box
                          component="span"
                          sx={{
                            width: 10,
                            height: 10,
                            borderRadius: "50%",
                            bgcolor: "action.disabledBackground",
                            flexShrink: 0,
                          }}
                        />
                      )}
                      <Typography variant="body2" component="span">
                        {showGroupPrefix ? `${groupLabel} · ${step.name}` : step.name}
                        {!step.isActive ? " (inactivo)" : ""}
                      </Typography>
                    </Stack>
                  </MenuItem>
                )
              })}
            </Select>
          </FormControl>
          <ProjectFilterAutocompleteCP
            value={draft.projectId}
            onChange={(projectId) => setDraft((prev) => ({ ...prev, projectId }))}
            label="Proyecto"
          />
        </Stack>
      </Stack>
    </Box>
  )
}
