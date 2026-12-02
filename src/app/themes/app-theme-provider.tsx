import { CssBaseline, ThemeProvider } from "@mui/material"
import { ReactNode, useMemo } from "react"
import { useAppSelector } from "../hooks"
import { RootState } from "../store"
import { createQuantumLotsTheme } from "./quantumlots-theme"

type AppThemeProviderProps = {
  readonly children: ReactNode
}

/**
 * Applies QuantumLots theme from branding preferences (dark by default).
 */
export default function AppThemeProvider({ children }: AppThemeProviderProps) {
  const themeMode = useAppSelector((state: RootState) => state.branding.themeMode)
  const theme = useMemo(() => createQuantumLotsTheme(themeMode), [themeMode])
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {children}
    </ThemeProvider>
  )
}
