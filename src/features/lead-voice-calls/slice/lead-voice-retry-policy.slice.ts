import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit"
import axios from "axios"
import { leadVoiceCallsStrings } from "../../../i18n/locales/lead-voice-calls.strings"
import {
  getLeadAssistantSettings,
  updateLeadAssistantSettings,
} from "../../lead-assistant/services/lead-assistant.http"
import type { LeadVoiceRetryPolicy } from "../../lead-assistant/types/lead-assistant.types"
import { RETRY_MAX_DELAYS, sortDelaysAscending } from "../business-logic/lead-voice-retry-policy.logic"

const s = leadVoiceCallsStrings.retryPolicy

export type LeadVoiceRetryPolicyState = {
  saved: LeadVoiceRetryPolicy | null
  draft: LeadVoiceRetryPolicy | null
  dialogOpen: boolean
  saving: boolean
  hasLoaded: boolean
  error: string | null
  isSaved: boolean
}

type ThunkState = { leadVoiceRetryPolicy: LeadVoiceRetryPolicyState }

const initialState: LeadVoiceRetryPolicyState = {
  saved: null,
  draft: null,
  dialogOpen: false,
  saving: false,
  hasLoaded: false,
  error: null,
  isSaved: false,
}

function clonePolicy(policy: LeadVoiceRetryPolicy | null): LeadVoiceRetryPolicy | null {
  return policy == null ? null : { ...policy, retryDelaysMinutes: [...policy.retryDelaysMinutes] }
}

function axiosMessage(err: unknown, fallback: string): string {
  if (axios.isAxiosError(err)) {
    const message = err.response?.data?.message
    if (typeof message === "string" && message.length > 0) return message
  }
  return fallback
}

export const fetchVoiceRetryPolicyThunk = createAsyncThunk<LeadVoiceRetryPolicy, void, { rejectValue: string }>(
  "leadVoiceRetryPolicy/fetch",
  async (_, { rejectWithValue }) => {
    try {
      return (await getLeadAssistantSettings()).voiceRetryPolicy
    } catch (err) {
      return rejectWithValue(axiosMessage(err, s.loadError))
    }
  },
)

export const saveVoiceRetryPolicyThunk = createAsyncThunk<LeadVoiceRetryPolicy, void, { rejectValue: string }>(
  "leadVoiceRetryPolicy/save",
  async (_, { getState, rejectWithValue }) => {
    const { draft } = (getState() as ThunkState).leadVoiceRetryPolicy
    if (draft == null) return rejectWithValue(s.saveError)
    try {
      const voiceRetryPolicy = { ...draft, retryDelaysMinutes: sortDelaysAscending(draft.retryDelaysMinutes) }
      return (await updateLeadAssistantSettings({ voiceRetryPolicy })).voiceRetryPolicy
    } catch (err) {
      return rejectWithValue(axiosMessage(err, s.saveError))
    }
  },
)

const leadVoiceRetryPolicySlice = createSlice({
  name: "leadVoiceRetryPolicy",
  initialState,
  reducers: {
    openVoiceRetryDialogAct(state) {
      state.dialogOpen = true
      state.error = null
      state.isSaved = false
      state.draft = clonePolicy(state.saved)
      if (state.draft != null) state.draft.retryDelaysMinutes = sortDelaysAscending(state.draft.retryDelaysMinutes)
    },
    closeVoiceRetryDialogAct(state) {
      state.dialogOpen = false
    },
    setVoiceRetryDelayAct(state, action: PayloadAction<{ index: number; minutes: number }>) {
      if (state.draft == null) return
      state.draft.retryDelaysMinutes[action.payload.index] = action.payload.minutes
      state.isSaved = false
    },
    addVoiceRetryDelayAct(state) {
      if (state.draft == null || state.draft.retryDelaysMinutes.length >= RETRY_MAX_DELAYS) return
      const last = state.draft.retryDelaysMinutes[state.draft.retryDelaysMinutes.length - 1]
      state.draft.retryDelaysMinutes.push(last ?? 10)
      state.isSaved = false
    },
    sortVoiceRetryDelaysAct(state) {
      if (state.draft == null) return
      state.draft.retryDelaysMinutes = sortDelaysAscending(state.draft.retryDelaysMinutes)
    },
    removeVoiceRetryDelayAct(state, action: PayloadAction<number>) {
      if (state.draft == null) return
      state.draft.retryDelaysMinutes.splice(action.payload, 1)
      state.isSaved = false
    },
    setVoiceRetryDelaysAct(state, action: PayloadAction<readonly number[]>) {
      if (state.draft == null) return
      state.draft.retryDelaysMinutes = sortDelaysAscending(action.payload)
      state.isSaved = false
    },
    setVoiceRetryWindowAct(
      state,
      action: PayloadAction<Partial<Pick<LeadVoiceRetryPolicy, "windowStartHour" | "windowEndHour">>>,
    ) {
      if (state.draft == null) return
      state.draft = { ...state.draft, ...action.payload }
      state.isSaved = false
    },
    setVoiceRetryFallbackAct(state, action: PayloadAction<boolean>) {
      if (state.draft == null) return
      state.draft.fallbackToAgent = action.payload
      state.isSaved = false
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchVoiceRetryPolicyThunk.fulfilled, (state, action) => {
        state.hasLoaded = true
        state.saved = action.payload
        if (!state.dialogOpen) state.draft = clonePolicy(action.payload)
      })
      .addCase(fetchVoiceRetryPolicyThunk.rejected, (state, action) => {
        state.error = action.payload ?? s.loadError
      })
      .addCase(saveVoiceRetryPolicyThunk.pending, (state) => {
        state.saving = true
        state.error = null
        state.isSaved = false
      })
      .addCase(saveVoiceRetryPolicyThunk.fulfilled, (state, action) => {
        state.saving = false
        state.isSaved = true
        state.saved = action.payload
        state.draft = clonePolicy(action.payload)
      })
      .addCase(saveVoiceRetryPolicyThunk.rejected, (state, action) => {
        state.saving = false
        state.error = action.payload ?? s.saveError
      })
  },
})

export const {
  openVoiceRetryDialogAct,
  closeVoiceRetryDialogAct,
  setVoiceRetryDelayAct,
  addVoiceRetryDelayAct,
  removeVoiceRetryDelayAct,
  sortVoiceRetryDelaysAct,
  setVoiceRetryDelaysAct,
  setVoiceRetryWindowAct,
  setVoiceRetryFallbackAct,
} = leadVoiceRetryPolicySlice.actions
export default leadVoiceRetryPolicySlice.reducer
