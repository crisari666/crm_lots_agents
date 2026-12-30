import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import axios from "axios"
import {
  sendCustomerMetaCapiEventAdmin,
  type MetaCapiStepEvent,
  type SendCustomerMetaCapiEventBody,
} from "../services/customers-ms.service"
import { customerMetaCapiStrings as s } from "../../../i18n/locales/customer-meta-capi.strings"

export type CustomerMetaCapiLastSent = {
  customerId: string
  eventName: MetaCapiStepEvent
  eventId: string
}

export type CustomerMetaCapiState = {
  sending: boolean
  sendError: string | null
  lastSent: CustomerMetaCapiLastSent | null
}

const initialState: CustomerMetaCapiState = {
  sending: false,
  sendError: null,
  lastSent: null,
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

export const sendCustomerMetaCapiEventThunk = createAsyncThunk(
  "customerMetaCapi/sendEvent",
  async (
    params: { customerId: string; body: SendCustomerMetaCapiEventBody },
    { rejectWithValue }
  ) => {
    try {
      const response = await sendCustomerMetaCapiEventAdmin(
        params.customerId,
        params.body
      )
      return {
        customerId: params.customerId,
        eventName: response.eventName,
        eventId: response.eventId,
      }
    } catch (err: unknown) {
      return rejectWithValue(axiosMessage(err, s.sendError))
    }
  }
)

const customerMetaCapiSlice = createSlice({
  name: "customerMetaCapi",
  initialState,
  reducers: {
    clearCustomerMetaCapiStatusAct: (state) => {
      state.sending = false
      state.sendError = null
      state.lastSent = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(sendCustomerMetaCapiEventThunk.pending, (state) => {
        state.sending = true
        state.sendError = null
        state.lastSent = null
      })
      .addCase(sendCustomerMetaCapiEventThunk.fulfilled, (state, action) => {
        state.sending = false
        state.lastSent = action.payload
      })
      .addCase(sendCustomerMetaCapiEventThunk.rejected, (state, action) => {
        state.sending = false
        state.sendError =
          (action.payload as string) ?? action.error.message ?? s.sendError
      })
  },
})

export const { clearCustomerMetaCapiStatusAct } = customerMetaCapiSlice.actions
export default customerMetaCapiSlice.reducer
