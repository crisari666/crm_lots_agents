import type { QuantumLotsThemeMode } from "../../../app/themes/quantumlots-theme"

export type BrandingPreferences = {
  readonly title: string
  readonly logoDataUrl: string | null
  readonly themeMode: QuantumLotsThemeMode
}

export const BRANDING_STORAGE_KEY = "ql.ui.branding"

export const DEFAULT_BRANDING: BrandingPreferences = {
  title: "",
  logoDataUrl: null,
  themeMode: "dark",
}
