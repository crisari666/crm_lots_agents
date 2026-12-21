import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import axios from "axios"
import {
  type CustomerMetaLeadMappedFieldItem,
  getCustomerMetaLeadMappedFieldsAdmin,
  retrieveCustomerMetaLeadAdmin,
} from "../services/customers-ms.service"
import { customerMetaLeadStrings as s } from "../../../i18n/locales/customer-meta-lead.strings"

export type CustomerMetaLeadDetail = {
  hasLead: boolean
  canRetrieve: boolean
  formName?: string
  campaignName?: string
  adName?: string
  items: CustomerMetaLeadMappedFieldItem[]
}

export type CustomerMetaLeadState = {
  detailByCustomerId: Record<string, CustomerMetaLeadDetail>
  detailLoading: boolean
  detailError: string | null
  retrieveLoading: boolean
  retrieveError: string | null
}

const initialState: CustomerMetaLeadState = {
  detailByCustomerId: {},
  detailLoading: false,
  detailError: null,
  retrieveLoading: false,
  retrieveError: null,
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

function toDetail(response: {
  hasLead: boolean
  canRetrieve?: boolean
  formName?: string
  campaignName?: string
  adName?: string
  items: CustomerMetaLeadMappedFieldItem[]
}): CustomerMetaLeadDetail {
  return {
    hasLead: response.hasLead,
    canRetrieve: response.canRetrieve === true,
    formName: response.formName,
    campaignName: response.campaignName,
    adName: response.adName,
    items: response.items,
  }
}

export const fetchCustomerMetaLeadMappedFieldsThunk = createAsyncThunk(
  "customerMetaLead/fetchByCustomer",
  async (customerId: string, { rejectWithValue }) => {
    try {
      const response = await getCustomerMetaLeadMappedFieldsAdmin(customerId)
      return { customerId, detail: toDetail(response) }
    } catch (err: unknown) {
      return rejectWithValue(axiosMessage(err, s.loadError))
    }
  }
)

export const retrieveCustomerMetaLeadThunk = createAsyncThunk(
  "customerMetaLead/retrieveByCustomer",
  async (customerId: string, { rejectWithValue }) => {
    try {
      const response = await retrieveCustomerMetaLeadAdmin(customerId)
      return { customerId, detail: toDetail(response) }
    } catch (err: unknown) {
      return rejectWithValue(axiosMessage(err, s.retrieveError))
    }
  }
)

const customerMetaLeadSlice = createSlice({
  name: "customerMetaLead",
  initialState,
  reducers: {
    clearCustomerMetaLeadDetailAct: (state) => {
      state.detailLoading = false
      state.detailError = null
      state.retrieveLoading = false
      state.retrieveError = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCustomerMetaLeadMappedFieldsThunk.pending, (state) => {
        state.detailLoading = true
        state.detailError = null
        state.retrieveError = null
      })
      .addCase(fetchCustomerMetaLeadMappedFieldsThunk.fulfilled, (state, action) => {
        state.detailLoading = false
        state.detailByCustomerId[action.payload.customerId] = action.payload.detail
      })
      .addCase(fetchCustomerMetaLeadMappedFieldsThunk.rejected, (state, action) => {
        state.detailLoading = false
        state.detailError = (action.payload as string) ?? action.error.message ?? s.loadError
      })
      .addCase(retrieveCustomerMetaLeadThunk.pending, (state) => {
        state.retrieveLoading = true
        state.retrieveError = null
      })
      .addCase(retrieveCustomerMetaLeadThunk.fulfilled, (state, action) => {
        state.retrieveLoading = false
        state.detailByCustomerId[action.payload.customerId] = action.payload.detail
      })
      .addCase(retrieveCustomerMetaLeadThunk.rejected, (state, action) => {
        state.retrieveLoading = false
        state.retrieveError =
          (action.payload as string) ?? action.error.message ?? s.retrieveError
      })
  },
})

export const { clearCustomerMetaLeadDetailAct } = customerMetaLeadSlice.actions
export default customerMetaLeadSlice.reducer
