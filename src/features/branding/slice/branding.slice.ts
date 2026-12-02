import { createSlice, PayloadAction } from "@reduxjs/toolkit"
import {
  BRANDING_STORAGE_KEY,
  BrandingPreferences,
  DEFAULT_BRANDING,
} from "../types/branding.type"
import type { QuantumLotsThemeMode } from "../../../app/themes/quantumlots-theme"

function readStoredBranding(): BrandingPreferences {
  try {
    const raw = localStorage.getItem(BRANDING_STORAGE_KEY)
    if (raw === null || raw === "") {
      return { ...DEFAULT_BRANDING }
    }
    const parsed = JSON.parse(raw) as Partial<BrandingPreferences>
    const themeMode: QuantumLotsThemeMode =
      parsed.themeMode === "light" || parsed.themeMode === "dark"
        ? parsed.themeMode
        : DEFAULT_BRANDING.themeMode
    return {
      title: typeof parsed.title === "string" ? parsed.title : DEFAULT_BRANDING.title,
      logoDataUrl:
        typeof parsed.logoDataUrl === "string" || parsed.logoDataUrl === null
          ? parsed.logoDataUrl
          : DEFAULT_BRANDING.logoDataUrl,
      themeMode,
    }
  } catch {
    return { ...DEFAULT_BRANDING }
  }
}

function persistBranding(preferences: BrandingPreferences): void {
  localStorage.setItem(BRANDING_STORAGE_KEY, JSON.stringify(preferences))
}

function toPreferences(state: BrandingPreferences): BrandingPreferences {
  return {
    title: state.title,
    logoDataUrl: state.logoDataUrl,
    themeMode: state.themeMode,
  }
}

const initialState: BrandingPreferences = readStoredBranding()

const brandingSlice = createSlice({
  name: "branding",
  initialState,
  reducers: {
    setTitle(state, action: PayloadAction<string>) {
      state.title = action.payload
      persistBranding(toPreferences(state))
    },
    setLogo(state, action: PayloadAction<string>) {
      state.logoDataUrl = action.payload
      persistBranding(toPreferences(state))
    },
    clearLogo(state) {
      state.logoDataUrl = null
      persistBranding(toPreferences(state))
    },
    setThemeMode(state, action: PayloadAction<QuantumLotsThemeMode>) {
      state.themeMode = action.payload
      persistBranding(toPreferences(state))
    },
    resetBranding() {
      persistBranding(DEFAULT_BRANDING)
      return { ...DEFAULT_BRANDING }
    },
  },
})

export const { setTitle, setLogo, clearLogo, setThemeMode, resetBranding } =
  brandingSlice.actions
export default brandingSlice.reducer
