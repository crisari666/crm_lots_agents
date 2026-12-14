import { useEffect, useMemo } from "react"
import {
  Autocomplete,
  Box,
  Button,
  Chip,
  Drawer,
  FormControlLabel,
  Stack,
  Switch,
  TextField,
  Typography,
} from "@mui/material"
import UserInterface from "../../../app/models/user-interface"
import { useAppDispatch, useAppSelector } from "../../../app/hooks"
import { metaLeadFormsStrings as s } from "../../../i18n/locales/meta-lead-forms.strings"
import { evaluateTemplateRefIssues } from "../../lead-assistant/business-logic/render-template-preview"
import { fetchUsersThunk } from "../../users-list/slice/user-list.slice"
import {
  closePanelAct,
  patchDraftAct,
  saveMetaLeadFormThunk,
} from "../slice/meta-lead-forms.slice"
import MetaLeadFormV2ReadinessCP from "./meta-lead-form-v2-readiness.cp"
import MetaLeadFormVoiceBookingTemplateCP from "./meta-lead-form-voice-booking-template.cp"
import type { MetaLeadFormFlowStrategy } from "../types/meta-lead-forms.types"

function getUserLabel(user: UserInterface): string {
  const name = `${user.name ?? ""} ${user.lastName ?? ""}`.trim()
  return name.length > 0 ? name : (user.email ?? user._id ?? "")
}

function FlowCard(props: {
  readonly strategy: MetaLeadFormFlowStrategy
  readonly selected: boolean
  readonly title: string
  readonly body: string
  readonly onSelect: () => void
}) {
  return (
    <Box
      role="button"
      tabIndex={0}
      onClick={props.onSelect}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault()
          props.onSelect()
        }
      }}
      sx={{
        cursor: "pointer",
        p: 2,
        border: 2,
        borderColor: props.selected ? "primary.main" : "divider",
        bgcolor: props.selected ? "action.selected" : "background.paper",
        transition: "border-color 200ms, background-color 200ms",
        "&:hover": { borderColor: "primary.light" },
      }}
    >
      <Typography variant="subtitle1" fontWeight={700}>
        {props.title}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75 }}>
        {props.body}
      </Typography>
    </Box>
  )
}

export default function MetaLeadFormEditorPanelCP() {
  const dispatch = useAppDispatch()
  const panelOpen = useAppSelector((state) => state.metaLeadForms.panelOpen)
  const editingId = useAppSelector((state) => state.metaLeadForms.editingId)
  const draft = useAppSelector((state) => state.metaLeadForms.draft)
  const saving = useAppSelector((state) => state.metaLeadForms.saving)
  const delayMinutes = useAppSelector((state) => state.metaLeadForms.delayDraftMinutes)
  const gotUsers = useAppSelector((state) => state.users.gotUsers)
  const users = useAppSelector((state) => state.users.users)

  useEffect(() => {
    if (panelOpen && !gotUsers) {
      void dispatch(fetchUsersThunk({ enable: true }))
    }
  }, [dispatch, gotUsers, panelOpen])

  const selectedUsers = useMemo(
    () =>
      draft.distributionUserIds
        .map((id) => users.find((user) => user._id === id))
        .filter((user): user is UserInterface => user != null),
    [draft.distributionUserIds, users],
  )

  const approvedTemplates = useAppSelector((state) => state.leadAssistant.setup.templates)
  const isVoiceTemplateValid =
    draft.flowStrategy !== "lead_conversation_voice" ||
    draft.voiceBookingTemplate == null ||
    evaluateTemplateRefIssues(draft.voiceBookingTemplate, approvedTemplates?.templates ?? null)
      .unmappedVariables.length === 0
  const canSave =
    isVoiceTemplateValid &&
    draft.formId.trim().length > 0 &&
    draft.formName.trim().length > 0 &&
    (!draft.leadsDistributionEnabled || draft.distributionUserIds.length > 0)

  return (
    <Drawer
      anchor="right"
      open={panelOpen}
      onClose={() => dispatch(closePanelAct())}
      PaperProps={{ sx: { width: { xs: "100%", sm: 480 }, p: 3 } }}
    >
      <Typography variant="h6" fontWeight={700} gutterBottom>
        {editingId != null ? s.editForm : s.addForm}
      </Typography>
      <Stack spacing={2.5} sx={{ mt: 1 }}>
        <TextField
          label={s.formName}
          value={draft.formName}
          onChange={(event) => dispatch(patchDraftAct({ formName: event.target.value }))}
          fullWidth
          required
        />
        <TextField
          label={s.formId}
          helperText={s.formIdHint}
          value={draft.formId}
          onChange={(event) => dispatch(patchDraftAct({ formId: event.target.value }))}
          fullWidth
          required
          inputProps={{
            style: { fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace" },
          }}
        />
        <Box>
          <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1.25 }}>
            {s.flowTitle}
          </Typography>
          <Stack spacing={1.5}>
            <FlowCard
              strategy="immediate_assign"
              selected={draft.flowStrategy === "immediate_assign"}
              title={s.flowImmediateTitle}
              body={s.flowImmediateBody}
              onSelect={() => dispatch(patchDraftAct({ flowStrategy: "immediate_assign" }))}
            />
            <FlowCard
              strategy="lead_conversation"
              selected={draft.flowStrategy === "lead_conversation"}
              title={s.flowQualifyTitle}
              body={s.flowQualifyBody}
              onSelect={() => dispatch(patchDraftAct({ flowStrategy: "lead_conversation" }))}
            />
            <FlowCard
              strategy="lead_conversation_v2"
              selected={draft.flowStrategy === "lead_conversation_v2"}
              title={s.flowV2Title}
              body={s.flowV2Body}
              onSelect={() => dispatch(patchDraftAct({ flowStrategy: "lead_conversation_v2" }))}
            />
            <FlowCard
              strategy="lead_conversation_voice"
              selected={draft.flowStrategy === "lead_conversation_voice"}
              title={s.flowVoiceTitle}
              body={s.flowVoiceBody}
              onSelect={() => dispatch(patchDraftAct({ flowStrategy: "lead_conversation_voice" }))}
            />
          </Stack>
          {draft.flowStrategy === "lead_conversation_v2" ? <MetaLeadFormV2ReadinessCP /> : null}
          {draft.flowStrategy === "lead_conversation_voice" ? (
            <Box sx={{ mt: 2 }}>
              <MetaLeadFormVoiceBookingTemplateCP />
            </Box>
          ) : null}
          {draft.flowStrategy === "lead_conversation" ||
          draft.flowStrategy === "lead_conversation_voice" ? (
            <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 1.5 }}>
              {s.settingsBody} ({delayMinutes} {s.settingsMinutes.toLowerCase()})
            </Typography>
          ) : null}
        </Box>
        <Box>
          <FormControlLabel
            control={
              <Switch
                checked={draft.leadsDistributionEnabled}
                onChange={(_, checked) =>
                  dispatch(patchDraftAct({ leadsDistributionEnabled: checked }))
                }
              />
            }
            label={s.distributionEnabled}
          />
          <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.5 }}>
            {s.distributionHint}
          </Typography>
          {draft.leadsDistributionEnabled ? (
            <Autocomplete<UserInterface, true, false, false>
              multiple
              sx={{ mt: 1.5 }}
              options={users}
              value={selectedUsers}
              onChange={(_event, value) =>
                dispatch(
                  patchDraftAct({
                    distributionUserIds: value
                      .map((user) => user._id ?? "")
                      .filter((id) => id.length > 0),
                  }),
                )
              }
              disabled={saving}
              getOptionLabel={getUserLabel}
              isOptionEqualToValue={(a, b) => a._id === b._id}
              renderTags={(value, getTagProps) =>
                value.map((user, index) => {
                  const { key, ...tagProps } = getTagProps({ index })
                  const total = draft.distributionTotalsByUserId[user._id ?? ""] ?? 0
                  return (
                    <Chip
                      key={key}
                      label={`${getUserLabel(user)} · ${total}`}
                      size="small"
                      {...tagProps}
                    />
                  )
                })
              }
              renderInput={(params) => (
                <TextField
                  {...params}
                  label={s.distributionUsers}
                  helperText={
                    draft.distributionUserIds.length === 0
                      ? s.distributionUsersRequired
                      : s.distributionUsersHint
                  }
                  error={draft.distributionUserIds.length === 0}
                />
              )}
            />
          ) : null}
        </Box>
        <FormControlLabel
          control={
            <Switch
              checked={draft.enabled}
              onChange={(_, checked) => dispatch(patchDraftAct({ enabled: checked }))}
            />
          }
          label={s.enabled}
        />
        <TextField
          label={s.notes}
          value={draft.notes}
          onChange={(event) => dispatch(patchDraftAct({ notes: event.target.value }))}
          fullWidth
          multiline
          minRows={2}
        />
        <Stack direction="row" spacing={1.5} justifyContent="flex-end">
          <Button onClick={() => dispatch(closePanelAct())}>{s.cancel}</Button>
          <Button
            variant="contained"
            disabled={!canSave || saving}
            onClick={() => {
              void dispatch(saveMetaLeadFormThunk())
            }}
          >
            {s.save}
          </Button>
        </Stack>
      </Stack>
    </Drawer>
  )
}
