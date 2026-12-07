import { CssBaseline, ThemeProvider } from "@mui/material"
import { ReactNode, useEffect, useMemo } from "react"
import { useAppSelector } from "../hooks"
import { RootState } from "../store"
import { createQuantumLotsTheme } from "./quantumlots-theme"

type AppThemeProviderProps = {
  readonly children: ReactNode
}

/**
 * Applies QuantumLots theme from branding preferences (dark by default).
 * Syncs document color-scheme so OS dark mode does not force-invert the UI.
 */
export default function AppThemeProvider({ children }: AppThemeProviderProps) {
  const themeMode = useAppSelector((state: RootState) => state.branding.themeMode)
  const theme = useMemo(() => createQuantumLotsTheme(themeMode), [themeMode])
  useEffect(() => {
    document.documentElement.style.colorScheme = themeMode
    document.documentElement.setAttribute("data-mui-color-scheme", themeMode)
  }, [themeMode])
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {children}
    </ThemeProvider>
  )
}
