import {
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormHelperText,
  Stack,
  TextField,
  Typography,
} from "@mui/material"
import { useEffect, useMemo, useState } from "react"
import CustomerStepMultiAutocompleteCP from "../../customer-v2/components/customer-step-multi-autocomplete.cp"
import type { CustomerStepV2 } from "../services/customer-steps-v2.service"

export type StepGroupInitialState = {
  readonly name: string
  readonly childIds: readonly string[]
}

export type StepGroupSubmitPayload = {
  readonly name: string
  readonly childIds: string[]
}

export type DialogStepGroupCpProps = {
  readonly open: boolean
  readonly saving: boolean
  readonly steps: readonly CustomerStepV2[]
  /** `null` = create mode; otherwise edit with prefilled name and children. */
  readonly initialGroup: StepGroupInitialState | null
  readonly onClose: () => void
  readonly onSubmit: (payload: StepGroupSubmitPayload) => Promise<void>
}

export default function DialogStepGroupCp({
  open,
  saving,
  steps,
  initialGroup,
  onClose,
  onSubmit,
}: DialogStepGroupCpProps) {
  const isEditMode = initialGroup !== null
  const [name, setName] = useState("")
  const [childIds, setChildIds] = useState<string[]>([])
  const [showValidation, setShowValidation] = useState(false)
  useEffect(() => {
    if (!open) {
      return
    }
    setName(initialGroup?.name ?? "")
    setChildIds([...(initialGroup?.childIds ?? [])])
    setShowValidation(false)
  }, [initialGroup, open])
  const trimmedName = useMemo(() => name.trim(), [name])
  const hasValidName = trimmedName.length > 0
  const hasChildren = childIds.length > 0
  const canSubmit = hasValidName && hasChildren
  const handleSubmit = async (): Promise<void> => {
    if (!canSubmit) {
      setShowValidation(true)
      return
    }
    await onSubmit({ name: trimmedName, childIds })
  }
  return (
    <Dialog open={open} onClose={saving ? undefined : onClose} fullWidth maxWidth="sm">
      <DialogTitle>{isEditMode ? "Edit group" : "Create group"}</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ mt: 1 }}>
          <Typography variant="body2" color="text.secondary">
            Group related steps so filters can match all children at once.
          </Typography>
          <TextField
            autoFocus
            label="Group name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            error={showValidation && !hasValidName}
            helperText={
              showValidation && !hasValidName
                ? "Enter a group name."
                : "Example: Dont Answer"
            }
            disabled={saving}
          />
          <Stack spacing={0.5}>
            <CustomerStepMultiAutocompleteCP
              steps={steps}
              value={childIds}
              onChange={setChildIds}
              label="Child steps"
              size="medium"
              emptyHint="Search and select steps"
            />
            {showValidation && !hasChildren ? (
              <FormHelperText error>Select at least one child step.</FormHelperText>
            ) : (
              <FormHelperText>
                Selected steps will share this group label for admin filters.
              </FormHelperText>
            )}
          </Stack>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={saving} sx={{ cursor: "pointer" }}>
          Cancel
        </Button>
        <Button
          variant="contained"
          onClick={() => {
            void handleSubmit()
          }}
          disabled={saving}
          startIcon={saving ? <CircularProgress size={16} color="inherit" /> : undefined}
          sx={{ cursor: "pointer" }}
        >
          {saving ? "Saving…" : isEditMode ? "Save group" : "Create group"}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
