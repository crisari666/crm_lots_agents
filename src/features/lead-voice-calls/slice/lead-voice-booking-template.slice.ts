import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit"
import axios from "axios"
import { leadVoiceCallsStrings } from "../../../i18n/locales/lead-voice-calls.strings"
import {
  getLeadAssistantSettings,
  updateLeadAssistantSettings,
} from "../../lead-assistant/services/lead-assistant.http"
import type { LeadTemplateRef } from "../../lead-assistant/types/lead-assistant.types"

const s = leadVoiceCallsStrings.bookingTemplate

export type LeadVoiceBookingTemplateState = {
  /** Template stored in the assistant settings (null when none). */
  saved: LeadTemplateRef | null
  draft: LeadTemplateRef | null
  dialogOpen: boolean
  loading: boolean
  saving: boolean
  hasLoaded: boolean
  error: string | null
  isSaved: boolean
}

type ThunkState = { leadVoiceBookingTemplate: LeadVoiceBookingTemplateState }

const initialState: LeadVoiceBookingTemplateState = {
  saved: null,
  draft: null,
  dialogOpen: false,
  loading: false,
  saving: false,
  hasLoaded: false,
  error: null,
  isSaved: false,
}

function axiosMessage(err: unknown, fallback: string): string {
  if (axios.isAxiosError(err)) {
    const message = err.response?.data?.message
    if (typeof message === "string" && message.length > 0) return message
  }
  return fallback
}

export const fetchVoiceBookingTemplateThunk = createAsyncThunk<
  LeadTemplateRef | null,
  void,
  { rejectValue: string }
>("leadVoiceBookingTemplate/fetch", async (_, { rejectWithValue }) => {
  try {
    const settings = await getLeadAssistantSettings()
    return settings.voiceBookingTemplate ?? null
  } catch (err) {
    return rejectWithValue(axiosMessage(err, s.loadError))
  }
})

export const saveVoiceBookingTemplateThunk = createAsyncThunk<
  LeadTemplateRef | null,
  void,
  { rejectValue: string }
>("leadVoiceBookingTemplate/save", async (_, { getState, rejectWithValue }) => {
  const { draft } = (getState() as ThunkState).leadVoiceBookingTemplate
  try {
    const settings = await updateLeadAssistantSettings({ voiceBookingTemplate: draft })
    return settings.voiceBookingTemplate ?? null
  } catch (err) {
    return rejectWithValue(axiosMessage(err, s.saveError))
  }
})

const leadVoiceBookingTemplateSlice = createSlice({
  name: "leadVoiceBookingTemplate",
  initialState,
  reducers: {
    openVoiceBookingDialogAct(state) {
      state.dialogOpen = true
      state.error = null
      state.isSaved = false
      state.draft = state.saved
    },
    closeVoiceBookingDialogAct(state) {
      state.dialogOpen = false
    },
    setVoiceBookingDraftAct(state, action: PayloadAction<LeadTemplateRef | null>) {
      state.draft = action.payload
      state.isSaved = false
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchVoiceBookingTemplateThunk.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchVoiceBookingTemplateThunk.fulfilled, (state, action) => {
        state.loading = false
        state.hasLoaded = true
        state.saved = action.payload
        if (!state.dialogOpen) state.draft = action.payload
      })
      .addCase(fetchVoiceBookingTemplateThunk.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload ?? s.loadError
      })
      .addCase(saveVoiceBookingTemplateThunk.pending, (state) => {
        state.saving = true
        state.error = null
        state.isSaved = false
      })
      .addCase(saveVoiceBookingTemplateThunk.fulfilled, (state, action) => {
        state.saving = false
        state.isSaved = true
        state.saved = action.payload
        state.draft = action.payload
      })
      .addCase(saveVoiceBookingTemplateThunk.rejected, (state, action) => {
        state.saving = false
        state.error = action.payload ?? s.saveError
      })
  },
})

export const { openVoiceBookingDialogAct, closeVoiceBookingDialogAct, setVoiceBookingDraftAct } =
  leadVoiceBookingTemplateSlice.actions
export default leadVoiceBookingTemplateSlice.reducer
