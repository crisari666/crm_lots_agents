import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit"
import axios from "axios"
import moment from "moment"
import { leadVoiceCallsStrings as s } from "../../../i18n/locales/lead-voice-calls.strings"
import {
  analyzeLeadVoiceCall,
  getLeadVoiceCallDetail,
  getLeadVoiceCallsSummary,
  getLeadVoiceCallTranscript,
  getLeadVoiceSessionDrawer,
  listLeadVoiceCalls,
  listLeadVoiceCallsGroupedByLead,
} from "../services/lead-voice-calls.http"
import type {
  LeadVoiceCallDetail,
  LeadVoiceCallGroupsPage,
  LeadVoiceCallItem,
  LeadVoiceCallLeadGroup,
  LeadVoiceCallsPage,
  LeadVoiceCallsQueryParams,
  LeadVoiceCallsSummary,
  LeadVoiceCallsView,
  LeadVoiceCallStatus,
  LeadVoiceConnectionQuality,
  LeadVoiceInterestLevel,
  LeadVoiceCallTranscriptLine,
  LeadVoiceCallTrigger,
  LeadVoiceDrawerChannel,
  LeadVoiceSessionDrawer,
  OpenLeadVoiceSessionInput,
} from "../types/lead-voice-calls.types"

const DEFAULT_RANGE_DAYS = 7

export type LeadVoiceCallsFilters = {
  dateFrom: string
  dateTo: string
  status: LeadVoiceCallStatus | ""
  trigger: LeadVoiceCallTrigger | ""
  interest: LeadVoiceInterestLevel | ""
  connection: LeadVoiceConnectionQuality | ""
  search: string
  projectId: string
  view: LeadVoiceCallsView
  page: number
  limit: 10 | 20 | 50
}

export type LeadVoiceCallsState = {
  filters: LeadVoiceCallsFilters
  calls: LeadVoiceCallItem[]
  groups: LeadVoiceCallLeadGroup[]
  total: number
  loading: boolean
  error: string | null
  summary: LeadVoiceCallsSummary | null
  summaryLoading: boolean
  summaryError: string | null
  selectedCallId: string | null
  selectedSessionId: string | null
  openedFromSession: boolean
  sessionLookup: LeadVoiceSessionDrawer | null
  sessionLookupLoading: boolean
  sessionLookupError: string | null
  drawerChannel: LeadVoiceDrawerChannel
  detail: LeadVoiceCallDetail | null
  detailLoading: boolean
  detailError: string | null
  analyzing: boolean
  analyzeError: string | null
  transcript: LeadVoiceCallTranscriptLine[]
  transcriptLoading: boolean
  transcriptError: string | null
  whatsappReloadNonce: number
}

type ThunkState = { leadVoiceCalls: LeadVoiceCallsState }

function buildDefaultRange(days: number): { dateFrom: string; dateTo: string } {
  return {
    dateFrom: moment().subtract(days - 1, "days").startOf("day").toISOString(),
    dateTo: moment().endOf("day").toISOString(),
  }
}

const initialState: LeadVoiceCallsState = {
  filters: {
    ...buildDefaultRange(DEFAULT_RANGE_DAYS),
    status: "",
    trigger: "",
    interest: "",
    connection: "",
    search: "",
    projectId: "",
    view: "leads",
    page: 0,
    limit: 20,
  },
  calls: [],
  groups: [],
  total: 0,
  loading: false,
  error: null,
  summary: null,
  summaryLoading: false,
  summaryError: null,
  selectedCallId: null,
  selectedSessionId: null,
  openedFromSession: false,
  sessionLookup: null,
  sessionLookupLoading: false,
  sessionLookupError: null,
  drawerChannel: "voip",
  detail: null,
  detailLoading: false,
  detailError: null,
  analyzing: false,
  analyzeError: null,
  transcript: [],
  transcriptLoading: false,
  transcriptError: null,
  whatsappReloadNonce: 0,
}

function axiosMessage(err: unknown, fallback: string): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as { message?: string | string[] } | undefined
    if (Array.isArray(data?.message)) return data.message.join(", ")
    if (typeof data?.message === "string") return data.message
  }
  return fallback
}

function toQueryParams(filters: LeadVoiceCallsFilters): LeadVoiceCallsQueryParams {
  return {
    from: filters.dateFrom,
    to: filters.dateTo,
    page: filters.page,
    limit: filters.limit,
    ...(filters.status ? { status: filters.status } : {}),
    ...(filters.trigger ? { trigger: filters.trigger } : {}),
    ...(filters.interest ? { interest: filters.interest } : {}),
    ...(filters.connection ? { connection: filters.connection } : {}),
    ...(filters.search.trim() ? { search: filters.search.trim() } : {}),
    ...(filters.projectId.trim() ? { projectId: filters.projectId.trim() } : {}),
  }
}

type ListPayload = { view: LeadVoiceCallsView; calls?: LeadVoiceCallsPage; groups?: LeadVoiceCallGroupsPage }

export const fetchLeadVoiceCallsThunk = createAsyncThunk<ListPayload, void, { rejectValue: string }>(
  "leadVoiceCalls/fetchList",
  async (_, { getState, rejectWithValue }) => {
    const { filters } = (getState() as ThunkState).leadVoiceCalls
    try {
      if (filters.view === "leads") {
        return { view: "leads", groups: await listLeadVoiceCallsGroupedByLead(toQueryParams(filters)) }
      }
      return { view: "calls", calls: await listLeadVoiceCalls(toQueryParams(filters)) }
    } catch (err: unknown) {
      return rejectWithValue(axiosMessage(err, s.loadError))
    }
  }
)

export const fetchLeadVoiceCallsSummaryThunk = createAsyncThunk<
  LeadVoiceCallsSummary,
  void,
  { rejectValue: string }
>("leadVoiceCalls/fetchSummary", async (_, { getState, rejectWithValue }) => {
  const { filters } = (getState() as ThunkState).leadVoiceCalls
  try {
    return await getLeadVoiceCallsSummary(toQueryParams(filters))
  } catch (err: unknown) {
    return rejectWithValue(axiosMessage(err, s.summaryError))
  }
})

export const fetchLeadVoiceCallDetailThunk = createAsyncThunk<
  LeadVoiceCallDetail,
  string,
  { rejectValue: string }
>("leadVoiceCalls/fetchDetail", async (callId, { rejectWithValue }) => {
  try {
    return await getLeadVoiceCallDetail(callId)
  } catch (err: unknown) {
    return rejectWithValue(axiosMessage(err, s.detailError))
  }
})

/** Runs the DeepSeek analysis of one call, then refreshes the list/summary KPIs. */
export const analyzeLeadVoiceCallThunk = createAsyncThunk<LeadVoiceCallDetail, string, { rejectValue: string }>(
  "leadVoiceCalls/analyze",
  async (callId, { dispatch, rejectWithValue }) => {
    try {
      const detail = await analyzeLeadVoiceCall(callId)
      void dispatch(refreshLeadVoiceCallsThunk())
      return detail
    } catch (err: unknown) {
      return rejectWithValue(axiosMessage(err, s.analysis.analyzeError))
    }
  }
)

export const fetchLeadVoiceCallTranscriptThunk = createAsyncThunk<
  LeadVoiceCallTranscriptLine[],
  string,
  { rejectValue: string }
>("leadVoiceCalls/fetchTranscript", async (callId, { rejectWithValue }) => {
  try {
    return (await getLeadVoiceCallTranscript(callId)).items
  } catch (err: unknown) {
    return rejectWithValue(axiosMessage(err, s.transcriptError))
  }
})

/** Reloads list and summary with the current filters. */
export const refreshLeadVoiceCallsThunk = createAsyncThunk<void, void>(
  "leadVoiceCalls/refresh",
  async (_, { dispatch }) => {
    await Promise.all([dispatch(fetchLeadVoiceCallsThunk()), dispatch(fetchLeadVoiceCallsSummaryThunk())])
  }
)

function findSessionIdForCall(state: LeadVoiceCallsState, callId: string): string | null {
  const fromCall = state.calls.find((row) => row.callId === callId)
  if (fromCall) return fromCall.sessionId
  for (const group of state.groups) {
    if (group.attempts.some((attempt) => attempt.callId === callId)) return group.sessionId
  }
  if (state.detail?.call.callId === callId) return state.detail.call.sessionId
  return state.selectedSessionId
}

function clearDrawerState(state: LeadVoiceCallsState): void {
  state.selectedCallId = null
  state.selectedSessionId = null
  state.openedFromSession = false
  state.sessionLookup = null
  state.sessionLookupLoading = false
  state.sessionLookupError = null
  state.detail = null
  state.detailError = null
  state.analyzeError = null
  state.transcript = []
  state.transcriptError = null
  state.drawerChannel = "voip"
  state.whatsappReloadNonce = 0
}

/** Selects a call and loads its detail + transcript (AI VoIP channel). */
export const openLeadVoiceCallThunk = createAsyncThunk<void, string>(
  "leadVoiceCalls/open",
  async (callId, { dispatch, getState }) => {
    const current = (getState() as ThunkState).leadVoiceCalls
    const sessionId = findSessionIdForCall(current, callId)
    const keepSessionDrawer = current.openedFromSession && sessionId != null && sessionId === current.selectedSessionId
    dispatch(selectLeadVoiceCallAct(callId))
    if (sessionId) dispatch(setLeadVoiceDrawerSessionAct(sessionId))
    if (!keepSessionDrawer) dispatch(setLeadVoiceOpenedFromSessionAct(false))
    dispatch(setLeadVoiceDrawerChannelAct("voip"))
    await Promise.all([
      dispatch(fetchLeadVoiceCallDetailThunk(callId)),
      dispatch(fetchLeadVoiceCallTranscriptThunk(callId)),
    ])
  }
)

/** Opens the drawer on the WhatsApp channel for the given call's session. */
export const openLeadVoiceWhatsappThunk = createAsyncThunk<void, string>(
  "leadVoiceCalls/openWhatsapp",
  async (callId, { dispatch, getState }) => {
    const current = (getState() as ThunkState).leadVoiceCalls
    const sessionId = findSessionIdForCall(current, callId)
    const keepSessionDrawer = current.openedFromSession && sessionId != null && sessionId === current.selectedSessionId
    dispatch(selectLeadVoiceCallAct(callId))
    if (sessionId) dispatch(setLeadVoiceDrawerSessionAct(sessionId))
    if (!keepSessionDrawer) dispatch(setLeadVoiceOpenedFromSessionAct(false))
    dispatch(setLeadVoiceDrawerChannelAct("whatsapp"))
    await Promise.all([
      dispatch(fetchLeadVoiceCallDetailThunk(callId)),
      dispatch(fetchLeadVoiceCallTranscriptThunk(callId)),
    ])
  }
)

export const fetchLeadVoiceSessionDrawerThunk = createAsyncThunk<
  LeadVoiceSessionDrawer,
  string,
  { rejectValue: string }
>("leadVoiceCalls/fetchSessionDrawer", async (sessionId, { rejectWithValue }) => {
  try {
    return await getLeadVoiceSessionDrawer(sessionId)
  } catch (err: unknown) {
    return rejectWithValue(axiosMessage(err, s.sessionDrawerError))
  }
})

/** Opens the drawer from a lead session (WhatsApp tab by default). */
export const openLeadVoiceSessionThunk = createAsyncThunk<void, OpenLeadVoiceSessionInput>(
  "leadVoiceCalls/openSession",
  async ({ sessionId, channel }, { dispatch }) => {
    dispatch(openLeadVoiceSessionAct({ sessionId, channel }))
    const lookup = await dispatch(fetchLeadVoiceSessionDrawerThunk(sessionId))
    if (!fetchLeadVoiceSessionDrawerThunk.fulfilled.match(lookup)) return
    const latestCallId = lookup.payload.latestCallId
    if (!latestCallId) return
    dispatch(selectLeadVoiceCallAct(latestCallId))
    await Promise.all([
      dispatch(fetchLeadVoiceCallDetailThunk(latestCallId)),
      dispatch(fetchLeadVoiceCallTranscriptThunk(latestCallId)),
    ])
  }
)

const leadVoiceCallsSlice = createSlice({
  name: "leadVoiceCalls",
  initialState,
  reducers: {
    setLeadVoiceCallsFiltersAct: (state, action: PayloadAction<Partial<LeadVoiceCallsFilters>>) => {
      state.filters = { ...state.filters, ...action.payload }
    },
    selectLeadVoiceCallAct: (state, action: PayloadAction<string | null>) => {
      if (action.payload == null) {
        clearDrawerState(state)
        return
      }
      state.selectedCallId = action.payload
      state.detail = null
      state.detailError = null
      state.analyzeError = null
      state.transcript = []
      state.transcriptError = null
    },
    setLeadVoiceDrawerSessionAct: (state, action: PayloadAction<string>) => {
      state.selectedSessionId = action.payload
    },
    openLeadVoiceSessionAct: (
      state,
      action: PayloadAction<{ sessionId: string; channel: LeadVoiceDrawerChannel }>,
    ) => {
      clearDrawerState(state)
      state.selectedSessionId = action.payload.sessionId
      state.openedFromSession = true
      state.drawerChannel = action.payload.channel
    },
    setLeadVoiceOpenedFromSessionAct: (state, action: PayloadAction<boolean>) => {
      state.openedFromSession = action.payload
    },
    bumpLeadVoiceWhatsappReloadAct: (state) => {
      state.whatsappReloadNonce += 1
    },
    setLeadVoiceDrawerChannelAct: (state, action: PayloadAction<LeadVoiceDrawerChannel>) => {
      state.drawerChannel = action.payload
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchLeadVoiceCallsThunk.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchLeadVoiceCallsThunk.fulfilled, (state, action) => {
        state.loading = false
        if (action.payload.view !== state.filters.view) return
        if (action.payload.groups) {
          state.groups = action.payload.groups.items
          state.total = action.payload.groups.total
          return
        }
        state.calls = action.payload.calls?.items ?? []
        state.total = action.payload.calls?.total ?? 0
      })
      .addCase(fetchLeadVoiceCallsThunk.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload ?? s.loadError
      })
      .addCase(fetchLeadVoiceCallsSummaryThunk.pending, (state) => {
        state.summaryLoading = true
        state.summaryError = null
      })
      .addCase(fetchLeadVoiceCallsSummaryThunk.fulfilled, (state, action) => {
        state.summaryLoading = false
        state.summary = action.payload
      })
      .addCase(fetchLeadVoiceCallsSummaryThunk.rejected, (state, action) => {
        state.summaryLoading = false
        state.summaryError = action.payload ?? s.summaryError
      })
      .addCase(fetchLeadVoiceCallDetailThunk.pending, (state) => {
        state.detailLoading = true
        state.detailError = null
      })
      .addCase(fetchLeadVoiceCallDetailThunk.fulfilled, (state, action) => {
        state.detailLoading = false
        if (action.meta.arg !== state.selectedCallId) return
        state.detail = action.payload
        if (!state.selectedSessionId) state.selectedSessionId = action.payload.call.sessionId
      })
      .addCase(fetchLeadVoiceSessionDrawerThunk.pending, (state) => {
        state.sessionLookupLoading = true
        state.sessionLookupError = null
      })
      .addCase(fetchLeadVoiceSessionDrawerThunk.fulfilled, (state, action) => {
        state.sessionLookupLoading = false
        if (action.meta.arg !== state.selectedSessionId) return
        state.sessionLookup = action.payload
      })
      .addCase(fetchLeadVoiceSessionDrawerThunk.rejected, (state, action) => {
        state.sessionLookupLoading = false
        if (action.meta.arg !== state.selectedSessionId) return
        state.sessionLookupError = action.payload ?? s.sessionDrawerError
      })
      .addCase(fetchLeadVoiceCallDetailThunk.rejected, (state, action) => {
        state.detailLoading = false
        state.detailError = action.payload ?? s.detailError
      })
      .addCase(analyzeLeadVoiceCallThunk.pending, (state) => {
        state.analyzing = true
        state.analyzeError = null
      })
      .addCase(analyzeLeadVoiceCallThunk.fulfilled, (state, action) => {
        state.analyzing = false
        if (action.meta.arg !== state.selectedCallId) return
        state.detail = action.payload
      })
      .addCase(analyzeLeadVoiceCallThunk.rejected, (state, action) => {
        state.analyzing = false
        state.analyzeError = action.payload ?? s.analysis.analyzeError
      })
      .addCase(fetchLeadVoiceCallTranscriptThunk.pending, (state) => {
        state.transcriptLoading = true
        state.transcriptError = null
      })
      .addCase(fetchLeadVoiceCallTranscriptThunk.fulfilled, (state, action) => {
        state.transcriptLoading = false
        if (action.meta.arg !== state.selectedCallId) return
        state.transcript = action.payload
      })
      .addCase(fetchLeadVoiceCallTranscriptThunk.rejected, (state, action) => {
        state.transcriptLoading = false
        state.transcriptError = action.payload ?? s.transcriptError
      })
  },
})

export const {
  setLeadVoiceCallsFiltersAct,
  selectLeadVoiceCallAct,
  setLeadVoiceDrawerSessionAct,
  openLeadVoiceSessionAct,
  setLeadVoiceOpenedFromSessionAct,
  bumpLeadVoiceWhatsappReloadAct,
  setLeadVoiceDrawerChannelAct,
} = leadVoiceCallsSlice.actions
export default leadVoiceCallsSlice.reducer
