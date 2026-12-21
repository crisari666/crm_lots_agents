import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import axios from "axios"
import type { RootState } from "../../../app/store"
import { leadsStrings as s } from "../../../i18n/locales/leads.strings"
import { fetchUsersThunk } from "../../users-list/slice/user-list.slice"
import { listCustomerStepsV2 } from "../../steps-v2/services/customer-steps-v2.service"
import { resolveCustomerListScopeUserIds } from "../business-logic/resolve-customer-list-scope-user-ids"
import {
  getCustomerMarketingResume,
  getLeadConversationsMarketingResume,
  getLeadsMarketingResume,
  getLeadVoiceCallsMarketingResume,
} from "../services/customer-marketing-resume.http"
import type { CustomerMarketingResume } from "../types/customer-marketing-resume.types"
import type { FilterFormState } from "../types/filter-form.types"
import { buildCustomerListQueryParams } from "../utils/build-customer-list-query"
import type { ListLeadConversationsParams } from "../../lead-conversations/types/lead-conversations.types"
import type { LeadVoiceCallsQueryParams } from "../../lead-voice-calls/types/lead-voice-calls.types"
import type { ListLeadsParams } from "../../leads/types/leads.types"

export type MarketingResumeFilterInput = Omit<FilterFormState, "createdFrom" | "createdTo"> & {
  createdFrom: string | null
  createdTo: string | null
}

export type MarketingResumeCohort = "customers" | "leads"

export type LeadsMarketingResumeParams = Omit<ListLeadsParams, "page" | "limit">
export type LeadConversationsMarketingResumeParams = Omit<ListLeadConversationsParams, "page" | "limit">
export type LeadVoiceCallsMarketingResumeParams = Omit<LeadVoiceCallsQueryParams, "page" | "limit">

export type MarketingResumeLastRequest =
  | { surface: "customers"; filters: MarketingResumeFilterInput }
  | { surface: "leads"; filters: LeadsMarketingResumeParams }
  | { surface: "conversations"; filters: LeadConversationsMarketingResumeParams }
  | { surface: "voice"; filters: LeadVoiceCallsMarketingResumeParams }

export function toMarketingResumeFilterInput(
  applied: FilterFormState
): MarketingResumeFilterInput {
  return {
    excludeFecha: applied.excludeFecha,
    unassignedOnly: applied.unassignedOnly,
    enabledOnly: applied.enabledOnly,
    referralOnly: applied.referralOnly,
    createdFrom: applied.createdFrom
      ? applied.createdFrom.clone().startOf("day").toISOString()
      : null,
    createdTo: applied.createdTo ? applied.createdTo.clone().endOf("day").toISOString() : null,
    assignedTo: applied.assignedTo,
    officeId: applied.officeId,
    createdBy: applied.createdBy,
    search: applied.search,
    customerStepGroup: applied.customerStepGroup,
    customerStepId: applied.customerStepId,
    projectId: applied.projectId,
  }
}

function toFilterFormState(input: MarketingResumeFilterInput): FilterFormState {
  return {
    ...input,
    createdFrom: null,
    createdTo: null,
  }
}

export type CustomerMarketingResumeState = {
  data: CustomerMarketingResume | null
  loading: boolean
  error: string | null
  lastRequest: MarketingResumeLastRequest | null
}

const initialState: CustomerMarketingResumeState = {
  data: null,
  loading: false,
  error: null,
  lastRequest: null,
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

async function fetchCustomerResume(
  applied: MarketingResumeFilterInput,
  dispatch: (action: unknown) => unknown,
  getState: () => unknown
): Promise<CustomerMarketingResume> {
  const initialState = getState() as RootState
  if (!initialState.users.gotUsers) {
    await dispatch(fetchUsersThunk({ enable: true }))
  }
  const state = getState() as RootState
  const users =
    state.users.usersOriginal.length > 0 ? state.users.usersOriginal : state.users.users
  const steps = await listCustomerStepsV2().catch(() => [])
  const scopeUserIds = resolveCustomerListScopeUserIds({
    currentUser: state.login.currentUser,
    officeId: applied.officeId,
    users,
  })
  const params = {
    ...buildCustomerListQueryParams(toFilterFormState(applied), { scopeUserIds, steps }),
    ...(!applied.excludeFecha && applied.createdFrom ? { createdFrom: applied.createdFrom } : {}),
    ...(!applied.excludeFecha && applied.createdTo ? { createdTo: applied.createdTo } : {}),
  }
  return getCustomerMarketingResume(params)
}

export const fetchCustomerMarketingResumeThunk = createAsyncThunk(
  "customerMarketingResume/fetchCustomers",
  async (applied: MarketingResumeFilterInput, { dispatch, getState, rejectWithValue }) => {
    try {
      return await fetchCustomerResume(applied, dispatch, getState)
    } catch (err: unknown) {
      return rejectWithValue(axiosMessage(err, s.marketingResumeLoadError))
    }
  }
)

export const fetchLeadsMarketingResumeThunk = createAsyncThunk(
  "customerMarketingResume/fetchLeads",
  async (filters: LeadsMarketingResumeParams, { rejectWithValue }) => {
    try {
      return await getLeadsMarketingResume(filters)
    } catch (err: unknown) {
      return rejectWithValue(axiosMessage(err, s.marketingResumeLoadError))
    }
  }
)

export const fetchLeadConversationsMarketingResumeThunk = createAsyncThunk(
  "customerMarketingResume/fetchConversations",
  async (filters: LeadConversationsMarketingResumeParams, { rejectWithValue }) => {
    try {
      return await getLeadConversationsMarketingResume(filters)
    } catch (err: unknown) {
      return rejectWithValue(axiosMessage(err, s.marketingResumeLoadError))
    }
  }
)

export const fetchLeadVoiceCallsMarketingResumeThunk = createAsyncThunk(
  "customerMarketingResume/fetchVoice",
  async (filters: LeadVoiceCallsMarketingResumeParams, { rejectWithValue }) => {
    try {
      return await getLeadVoiceCallsMarketingResume(filters)
    } catch (err: unknown) {
      return rejectWithValue(axiosMessage(err, s.marketingResumeLoadError))
    }
  }
)

export const retryMarketingResumeThunk = createAsyncThunk(
  "customerMarketingResume/retry",
  async (_, { dispatch, getState, rejectWithValue }) => {
    const lastRequest = (getState() as RootState).customerMarketingResume.lastRequest
    if (!lastRequest) {
      return rejectWithValue(s.marketingResumeLoadError)
    }
    try {
      if (lastRequest.surface === "customers") {
        return await fetchCustomerResume(lastRequest.filters, dispatch, getState)
      }
      if (lastRequest.surface === "leads") {
        return await getLeadsMarketingResume(lastRequest.filters)
      }
      if (lastRequest.surface === "conversations") {
        return await getLeadConversationsMarketingResume(lastRequest.filters)
      }
      return await getLeadVoiceCallsMarketingResume(lastRequest.filters)
    } catch (err: unknown) {
      return rejectWithValue(axiosMessage(err, s.marketingResumeLoadError))
    }
  }
)

const customerMarketingResumeSlice = createSlice({
  name: "customerMarketingResume",
  initialState,
  reducers: {
    clearMarketingResumeAct: (state) => {
      state.data = null
      state.error = null
      state.lastRequest = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCustomerMarketingResumeThunk.pending, (state, action) => {
        state.loading = true
        state.error = null
        state.lastRequest = { surface: "customers", filters: action.meta.arg }
      })
      .addCase(fetchLeadsMarketingResumeThunk.pending, (state, action) => {
        state.loading = true
        state.error = null
        state.lastRequest = { surface: "leads", filters: action.meta.arg }
      })
      .addCase(fetchLeadConversationsMarketingResumeThunk.pending, (state, action) => {
        state.loading = true
        state.error = null
        state.lastRequest = { surface: "conversations", filters: action.meta.arg }
      })
      .addCase(fetchLeadVoiceCallsMarketingResumeThunk.pending, (state, action) => {
        state.loading = true
        state.error = null
        state.lastRequest = { surface: "voice", filters: action.meta.arg }
      })
      .addCase(fetchCustomerMarketingResumeThunk.fulfilled, (state, action) => {
        state.loading = false
        state.data = action.payload
      })
      .addCase(fetchLeadsMarketingResumeThunk.fulfilled, (state, action) => {
        state.loading = false
        state.data = action.payload
      })
      .addCase(fetchLeadConversationsMarketingResumeThunk.fulfilled, (state, action) => {
        state.loading = false
        state.data = action.payload
      })
      .addCase(fetchLeadVoiceCallsMarketingResumeThunk.fulfilled, (state, action) => {
        state.loading = false
        state.data = action.payload
      })
      .addCase(retryMarketingResumeThunk.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(retryMarketingResumeThunk.fulfilled, (state, action) => {
        state.loading = false
        state.data = action.payload
      })
      .addCase(fetchCustomerMarketingResumeThunk.rejected, (state, action) => {
        state.loading = false
        state.error =
          typeof action.payload === "string" ? action.payload : s.marketingResumeLoadError
      })
      .addCase(fetchLeadsMarketingResumeThunk.rejected, (state, action) => {
        state.loading = false
        state.error =
          typeof action.payload === "string" ? action.payload : s.marketingResumeLoadError
      })
      .addCase(fetchLeadConversationsMarketingResumeThunk.rejected, (state, action) => {
        state.loading = false
        state.error =
          typeof action.payload === "string" ? action.payload : s.marketingResumeLoadError
      })
      .addCase(fetchLeadVoiceCallsMarketingResumeThunk.rejected, (state, action) => {
        state.loading = false
        state.error =
          typeof action.payload === "string" ? action.payload : s.marketingResumeLoadError
      })
      .addCase(retryMarketingResumeThunk.rejected, (state, action) => {
        state.loading = false
        state.error =
          typeof action.payload === "string" ? action.payload : s.marketingResumeLoadError
      })
  },
})

export const { clearMarketingResumeAct } = customerMarketingResumeSlice.actions

export default customerMarketingResumeSlice.reducer
