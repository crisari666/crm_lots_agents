import { Alert, Box, Typography } from "@mui/material"
import axios from "axios"
import { useCallback, useEffect, useMemo, useState } from "react"
import DialogStepCp from "./dialog-step.cp"
import DialogStepGroupCp, {
  type StepGroupInitialState,
  type StepGroupSubmitPayload,
} from "./dialog-step-group.cp"
import ListStepCp from "./list-step.cp"
import StepsV2ControlsCp from "./steps-v2-controls.cp"
import {
  createCustomerStepV2,
  listCustomerStepsV2,
  type CreateCustomerStepV2Body,
  type CustomerStepV2,
  updateCustomerStepV2,
} from "../services/customer-steps-v2.service"

function readAxiosMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { message?: string | string[] } | undefined
    if (Array.isArray(data?.message)) {
      return data.message.join(", ")
    }
    if (typeof data?.message === "string") {
      return data.message
    }
  }
  return fallback
}

export default function StepsV2ContentCp() {
  const [items, setItems] = useState<CustomerStepV2[]>([])
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedStep, setSelectedStep] = useState<CustomerStepV2 | null>(null)
  const [groupDialogOpen, setGroupDialogOpen] = useState(false)
  const [editingGroup, setEditingGroup] = useState<StepGroupInitialState | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const loadSteps = useCallback(async (): Promise<void> => {
    setLoading(true)
    setErrorMessage(null)
    try {
      const data = await listCustomerStepsV2()
      setItems(data)
    } catch (error: unknown) {
      setErrorMessage(readAxiosMessage(error, "Could not load steps."))
    } finally {
      setLoading(false)
    }
  }, [])
  useEffect(() => {
    void loadSteps()
  }, [loadSteps])
  const openCreateDialog = (): void => {
    setSelectedStep(null)
    setDialogOpen(true)
  }
  const openUpdateDialog = (step: CustomerStepV2): void => {
    setSelectedStep(step)
    setDialogOpen(true)
  }
  const closeDialog = (): void => {
    if (saving) {
      return
    }
    setDialogOpen(false)
    setSelectedStep(null)
  }
  const openCreateGroupDialog = (): void => {
    setEditingGroup(null)
    setGroupDialogOpen(true)
  }
  const openEditGroupDialog = (groupName: string): void => {
    const childIds = items
      .filter((step) => (step.group?.trim() ?? "") === groupName)
      .map((step) => step.id)
    setEditingGroup({ name: groupName, childIds })
    setGroupDialogOpen(true)
  }
  const closeGroupDialog = (): void => {
    if (saving) {
      return
    }
    setGroupDialogOpen(false)
    setEditingGroup(null)
  }
  const submitDialog = async (payload: CreateCustomerStepV2Body): Promise<void> => {
    setSaving(true)
    setErrorMessage(null)
    try {
      if (selectedStep === null) {
        await createCustomerStepV2(payload)
      } else {
        await updateCustomerStepV2(selectedStep.id, payload)
      }
      setDialogOpen(false)
      setSelectedStep(null)
      await loadSteps()
    } catch (error: unknown) {
      setErrorMessage(readAxiosMessage(error, "Could not save step."))
    } finally {
      setSaving(false)
    }
  }
  const submitGroupDialog = async (payload: StepGroupSubmitPayload): Promise<void> => {
    setSaving(true)
    setErrorMessage(null)
    try {
      const nextName = payload.name.trim()
      const selectedIdSet = new Set(payload.childIds)
      const previousName = editingGroup?.name.trim() ?? ""
      const previousMembers =
        previousName !== ""
          ? items.filter((step) => (step.group?.trim() ?? "") === previousName)
          : []
      const patches: Array<Promise<CustomerStepV2>> = []
      for (const stepId of payload.childIds) {
        patches.push(updateCustomerStepV2(stepId, { group: nextName }))
      }
      for (const step of previousMembers) {
        if (!selectedIdSet.has(step.id)) {
          patches.push(updateCustomerStepV2(step.id, { group: null }))
        }
      }
      await Promise.all(patches)
      setGroupDialogOpen(false)
      setEditingGroup(null)
      await loadSteps()
    } catch (error: unknown) {
      setErrorMessage(readAxiosMessage(error, "Could not save group."))
    } finally {
      setSaving(false)
    }
  }
  const groupOptions = useMemo(() => {
    const names = new Set<string>()
    for (const item of items) {
      const trimmed = item.group?.trim()
      if (trimmed) {
        names.add(trimmed)
      }
    }
    return Array.from(names).sort((a, b) => a.localeCompare(b))
  }, [items])
  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 2 }}>
        Customer Steps V2
      </Typography>
      {errorMessage ? (
        <Alert severity="error" sx={{ mb: 2 }}>
          {errorMessage}
        </Alert>
      ) : null}
      <StepsV2ControlsCp
        onAddStep={openCreateDialog}
        onCreateGroup={openCreateGroupDialog}
      />
      <ListStepCp
        items={items}
        loading={loading}
        onSelectStep={openUpdateDialog}
        onEditGroup={openEditGroupDialog}
      />
      <DialogStepCp
        open={dialogOpen}
        selectedStep={selectedStep}
        saving={saving}
        groupOptions={groupOptions}
        onClose={closeDialog}
        onSubmit={submitDialog}
      />
      <DialogStepGroupCp
        open={groupDialogOpen}
        saving={saving}
        steps={items}
        initialGroup={editingGroup}
        onClose={closeGroupDialog}
        onSubmit={submitGroupDialog}
      />
    </Box>
  )
}
