import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit"
import axios from "axios"
import { leadConversationsStrings as s } from "../../../i18n/locales/lead-conversations.strings"
import {
  deleteLeadConversation,
  getLeadConversationStats,
  listLeadConversationMessages,
  listLeadConversations,
  restartLeadConversation,
  startLeadVoiceCall,
} from "../services/lead-conversations.http"
import type { LeadScheduledCall } from "../../leads/types/leads.types"
import type {
  LeadConversationFlowFilter,
  LeadConversationListItem,
  LeadConversationMessage,
  LeadConversationMessagesPage,
  LeadConversationStatsResponse,
  LeadConversationStatus,
  LeadConversationStep,
  ListLeadConversationsResponse,
  RestartLeadConversationResponse,
  StartLeadVoiceCallResponse,
} from "../types/lead-conversations.types"

type LeadConversationsFilters = {
  status: LeadConversationStatus | ""
  step: LeadConversationStep | ""
  flow: LeadConversationFlowFilter
  search: string
  projectId: string
  page: number
  limit: 10 | 20 | 50
}

function buildDefaultStatsRange(): { statsDateFrom: string; statsDateTo: string } {
  const dateEnd = new Date()
  dateEnd.setHours(23, 59, 59, 999)
  const dateStart = new Date()
  dateStart.setDate(dateStart.getDate() - 30)
  dateStart.setHours(0, 0, 0, 0)
  return { statsDateFrom: dateStart.toISOString(), statsDateTo: dateEnd.toISOString() }
}

export type LeadConversationsState = {
  items: LeadConversationListItem[]
  total: number
  loading: boolean
  error: string | null
  filters: LeadConversationsFilters
  statsDateFrom: string
  statsDateTo: string
  stats: LeadConversationStatsResponse | null
  statsLoading: boolean
  statsError: string | null
  selectedSessionId: string | null
  /** Optional schedule context when opening the chat drawer from the leads inbox. */
  drawerSchedule: LeadScheduledCall | null
  messages: LeadConversationMessage[]
  messagesNextBefore: string | null
  messagesLoading: boolean
  messagesError: string | null
  isActionRunning: boolean
  actionError: string | null
  actionNotice: string | null
}

const initialStatsRange = buildDefaultStatsRange()

const initialState: LeadConversationsState = {
  items: [],
  total: 0,
  loading: false,
  error: null,
  filters: { status: "", step: "", flow: "", search: "", projectId: "", page: 0, limit: 20 },
  statsDateFrom: initialStatsRange.statsDateFrom,
  statsDateTo: initialStatsRange.statsDateTo,
  stats: null,
  statsLoading: false,
  statsError: null,
  selectedSessionId: null,
  drawerSchedule: null,
  messages: [],
  messagesNextBefore: null,
  messagesLoading: false,
  messagesError: null,
  isActionRunning: false,
  actionError: null,
  actionNotice: null,
}

type ThunkState = { leadConversations: LeadConversationsState }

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

export const fetchLeadConversationsThunk = createAsyncThunk<
  ListLeadConversationsResponse,
  void,
  { rejectValue: string }
>("leadConversations/fetchList", async (_, { getState, rejectWithValue }) => {
  const { filters } = (getState() as ThunkState).leadConversations
  try {
    return await listLeadConversations({
      page: filters.page,
      limit: filters.limit,
      search: filters.search,
      ...(filters.status ? { status: filters.status } : {}),
      ...(filters.step ? { step: filters.step } : {}),
      ...(filters.flow ? { flow: filters.flow } : {}),
      ...(filters.projectId.trim() ? { projectId: filters.projectId.trim() } : {}),
    })
  } catch (err: unknown) {
    return rejectWithValue(axiosMessage(err, s.loadError))
  }
})

export const fetchLeadConversationStatsThunk = createAsyncThunk<
  LeadConversationStatsResponse,
  void,
  { rejectValue: string }
>("leadConversations/fetchStats", async (_, { getState, rejectWithValue }) => {
  const { statsDateFrom, statsDateTo } = (getState() as ThunkState).leadConversations
  try {
    return await getLeadConversationStats({ from: statsDateFrom, to: statsDateTo })
  } catch (err: unknown) {
    return rejectWithValue(axiosMessage(err, s.statsLoadError))
  }
})

export const fetchLeadConversationMessagesThunk = createAsyncThunk<
  LeadConversationMessagesPage,
  { sessionId: string; before?: string },
  { rejectValue: string }
>("leadConversations/fetchMessages", async ({ sessionId, before }, { rejectWithValue }) => {
  try {
    return await listLeadConversationMessages(sessionId, before)
  } catch (err: unknown) {
    return rejectWithValue(axiosMessage(err, s.messagesLoadError))
  }
})

export const deleteLeadConversationThunk = createAsyncThunk<
  { deleted: true },
  string,
  { rejectValue: string }
>("leadConversations/delete", async (sessionId, { dispatch, rejectWithValue }) => {
  try {
    const result = await deleteLeadConversation(sessionId)
    void dispatch(fetchLeadConversationsThunk())
    return result
  } catch (err: unknown) {
    return rejectWithValue(axiosMessage(err, s.actionError))
  }
})

export const restartLeadConversationThunk = createAsyncThunk<
  RestartLeadConversationResponse,
  string,
  { rejectValue: string }
>("leadConversations/restart", async (sessionId, { dispatch, rejectWithValue }) => {
  try {
    const result = await restartLeadConversation(sessionId)
    void dispatch(fetchLeadConversationsThunk())
    void dispatch(fetchLeadConversationMessagesThunk({ sessionId }))
    return result
  } catch (err: unknown) {
    return rejectWithValue(axiosMessage(err, s.actionError))
  }
})

export const startLeadVoiceCallThunk = createAsyncThunk<
  StartLeadVoiceCallResponse,
  string,
  { rejectValue: string }
>("leadConversations/startVoiceCall", async (sessionId, { dispatch, rejectWithValue }) => {
  try {
    const result = await startLeadVoiceCall(sessionId)
    void dispatch(fetchLeadConversationsThunk())
    void dispatch(fetchLeadConversationMessagesThunk({ sessionId }))
    return result
  } catch (err: unknown) {
    return rejectWithValue(axiosMessage(err, s.startVoiceError))
  }
})

const leadConversationsSlice = createSlice({
  name: "leadConversations",
  initialState,
  reducers: {
    setLeadConversationsFiltersAct: (state, action: PayloadAction<Partial<LeadConversationsFilters>>) => {
      state.filters = { ...state.filters, ...action.payload }
    },
    setLeadConversationStatsRangeAct: (
      state,
      action: PayloadAction<{ statsDateFrom: string; statsDateTo: string }>
    ) => {
      state.statsDateFrom = action.payload.statsDateFrom
      state.statsDateTo = action.payload.statsDateTo
    },
    selectLeadConversationAct: (state, action: PayloadAction<string | null>) => {
      state.selectedSessionId = action.payload
      state.messages = []
      state.messagesNextBefore = null
      state.messagesError = null
      state.actionError = null
      // Cleared on every select; leads inbox re-sets via setLeadConversationDrawerScheduleAct after.
      state.drawerSchedule = null
    },
    upsertLeadConversationItemAct: (state, action: PayloadAction<LeadConversationListItem>) => {
      const next = action.payload
      const index = state.items.findIndex((row) => row.sessionId === next.sessionId)
      if (index >= 0) {
        state.items[index] = { ...state.items[index], ...next }
      } else {
        state.items = [next, ...state.items]
      }
    },
    setLeadConversationDrawerScheduleAct: (
      state,
      action: PayloadAction<LeadScheduledCall | null>
    ) => {
      state.drawerSchedule = action.payload
    },
    clearLeadConversationNoticeAct: (state) => {
      state.actionNotice = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchLeadConversationsThunk.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchLeadConversationsThunk.fulfilled, (state, action) => {
        state.loading = false
        state.items = action.payload.items
        state.total = action.payload.total
      })
      .addCase(fetchLeadConversationsThunk.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload ?? s.loadError
      })
      .addCase(fetchLeadConversationStatsThunk.pending, (state) => {
        state.statsLoading = true
        state.statsError = null
      })
      .addCase(fetchLeadConversationStatsThunk.fulfilled, (state, action) => {
        state.statsLoading = false
        state.stats = action.payload
      })
      .addCase(fetchLeadConversationStatsThunk.rejected, (state, action) => {
        state.statsLoading = false
        state.statsError = action.payload ?? s.statsLoadError
      })
      .addCase(fetchLeadConversationMessagesThunk.pending, (state, action) => {
        state.messagesLoading = true
        state.messagesError = null
        if (!action.meta.arg.before) {
          state.messages = []
          state.messagesNextBefore = null
        }
      })
      .addCase(fetchLeadConversationMessagesThunk.fulfilled, (state, action) => {
        if (action.meta.arg.sessionId !== state.selectedSessionId) return
        const isOlderPage = Boolean(action.meta.arg.before)
        state.messagesLoading = false
        state.messages = isOlderPage ? [...action.payload.items, ...state.messages] : action.payload.items
        state.messagesNextBefore = action.payload.nextBefore ?? null
      })
      .addCase(fetchLeadConversationMessagesThunk.rejected, (state, action) => {
        state.messagesLoading = false
        state.messagesError = action.payload ?? s.messagesLoadError
      })
      .addCase(deleteLeadConversationThunk.pending, (state) => {
        state.isActionRunning = true
        state.actionError = null
      })
      .addCase(deleteLeadConversationThunk.fulfilled, (state) => {
        state.isActionRunning = false
        state.selectedSessionId = null
        state.drawerSchedule = null
        state.messages = []
        state.actionNotice = s.deleted
      })
      .addCase(deleteLeadConversationThunk.rejected, (state, action) => {
        state.isActionRunning = false
        state.actionError = action.payload ?? s.actionError
      })
      .addCase(restartLeadConversationThunk.pending, (state) => {
        state.isActionRunning = true
        state.actionError = null
      })
      .addCase(restartLeadConversationThunk.fulfilled, (state, action) => {
        state.isActionRunning = false
        if (action.payload.reason === "v2_waits_for_customer") {
          state.actionNotice = s.restartV2Waits
          return
        }
        state.actionNotice = action.payload.sent ? s.restartSent : s.restartNotSent
      })
      .addCase(restartLeadConversationThunk.rejected, (state, action) => {
        state.isActionRunning = false
        state.actionError = action.payload ?? s.actionError
      })
      .addCase(startLeadVoiceCallThunk.pending, (state) => {
        state.isActionRunning = true
        state.actionError = null
      })
      .addCase(startLeadVoiceCallThunk.fulfilled, (state, action) => {
        state.isActionRunning = false
        state.actionNotice = s.startVoiceQueued
        const index = state.items.findIndex((row) => row.sessionId === action.payload.sessionId)
        if (index >= 0) {
          state.items[index] = {
            ...state.items[index],
            voiceCallStatus: "scheduled",
          }
        }
      })
      .addCase(startLeadVoiceCallThunk.rejected, (state, action) => {
        state.isActionRunning = false
        state.actionError = action.payload ?? s.startVoiceError
      })
  },
})

export const {
  setLeadConversationsFiltersAct,
  setLeadConversationStatsRangeAct,
  selectLeadConversationAct,
  upsertLeadConversationItemAct,
  setLeadConversationDrawerScheduleAct,
  clearLeadConversationNoticeAct,
} = leadConversationsSlice.actions
export default leadConversationsSlice.reducer
