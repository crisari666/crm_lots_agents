import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit"
import axios from "axios"
import { leadsStrings as s } from "../../../../i18n/locales/leads.strings"
import { getLeadJourney } from "../services/lead-journey.http"
import type { LeadJourneyOpenTarget, LeadJourneyResult } from "../types/lead-journey.types"

export type LeadJourneyState = {
  open: boolean
  customerId: string | null
  sessionId: string | null
  data: LeadJourneyResult | null
  loading: boolean
  error: string | null
}

const initialState: LeadJourneyState = {
  open: false,
  customerId: null,
  sessionId: null,
  data: null,
  loading: false,
  error: null,
}

function axiosMessage(err: unknown, fallback: string): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as { message?: string | string[] }
    if (Array.isArray(data?.message)) {
      return data.message.join(", ")
    }
    if (typeof data?.message === "string") {
      return data.message
    }
  }
  return fallback
}

export const fetchLeadJourneyThunk = createAsyncThunk(
  "leadJourney/fetch",
  async (customerId: string, { rejectWithValue }) => {
    try {
      return await getLeadJourney(customerId)
    } catch (err: unknown) {
      return rejectWithValue(axiosMessage(err, s.journeyLoadError))
    }
  }
)

export const openLeadJourneyThunk = createAsyncThunk(
  "leadJourney/open",
  async (target: LeadJourneyOpenTarget, { dispatch }) => {
    dispatch(leadJourneySlice.actions.openLeadJourneyAct(target))
    await dispatch(fetchLeadJourneyThunk(target.customerId))
  }
)

const leadJourneySlice = createSlice({
  name: "leadJourney",
  initialState,
  reducers: {
    openLeadJourneyAct: (state, action: PayloadAction<LeadJourneyOpenTarget>) => {
      state.open = true
      state.customerId = action.payload.customerId
      state.sessionId = action.payload.sessionId ?? null
      state.data = null
      state.error = null
    },
    closeLeadJourneyAct: (state) => {
      state.open = false
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchLeadJourneyThunk.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchLeadJourneyThunk.fulfilled, (state, action) => {
        state.loading = false
        state.data = action.payload
        state.sessionId = action.payload.snapshot.sessionId ?? state.sessionId
      })
      .addCase(fetchLeadJourneyThunk.rejected, (state, action) => {
        state.loading = false
        state.error = typeof action.payload === "string" ? action.payload : s.journeyLoadError
      })
  },
})

export const { openLeadJourneyAct, closeLeadJourneyAct } = leadJourneySlice.actions

export default leadJourneySlice.reducer
