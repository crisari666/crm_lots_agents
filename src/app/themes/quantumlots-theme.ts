import { createTheme, Theme } from "@mui/material/styles"

export type QuantumLotsThemeMode = "dark" | "light"

const brand = {
  cyan: "#00C2CB",
  navy: "#002B5B",
  backgroundDark: "#0B1220",
  surfaceDark: "#0F1B2D",
  surfaceElevatedDark: "#10243A",
  textDark: "#F8FAFC",
  mutedDark: "#94A3B8",
  borderDark: "rgba(148, 163, 184, 0.24)",
  backgroundLight: "#F8FAFC",
  surfaceLight: "#FFFFFF",
  textLight: "#0F172A",
  mutedLight: "#475569",
  borderLight: "rgba(15, 23, 42, 0.12)",
} as const

/**
 * Creates the QuantumLots MUI theme (dark-first, cyan/navy brand).
 */
export function createQuantumLotsTheme(mode: QuantumLotsThemeMode = "dark"): Theme {
  const isDark = mode === "dark"
  return createTheme({
    palette: {
      mode,
      primary: {
        main: brand.cyan,
        dark: brand.navy,
        contrastText: isDark ? brand.backgroundDark : "#FFFFFF",
      },
      secondary: {
        main: brand.navy,
        contrastText: "#FFFFFF",
      },
      background: {
        default: isDark ? brand.backgroundDark : brand.backgroundLight,
        paper: isDark ? brand.surfaceDark : brand.surfaceLight,
      },
      text: {
        primary: isDark ? brand.textDark : brand.textLight,
        secondary: isDark ? brand.mutedDark : brand.mutedLight,
      },
      divider: isDark ? brand.borderDark : brand.borderLight,
      error: {
        main: "#EF4444",
      },
    },
    typography: {
      fontFamily: '"Fira Sans", "Helvetica", "Arial", sans-serif',
      h6: {
        fontWeight: 600,
        letterSpacing: "-0.01em",
      },
      button: {
        textTransform: "none",
        fontWeight: 600,
      },
    },
    shape: {
      borderRadius: 8,
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          html: {
            colorScheme: mode,
            backgroundColor: isDark ? brand.backgroundDark : brand.backgroundLight,
          },
          body: {
            backgroundColor: isDark ? brand.backgroundDark : brand.backgroundLight,
            color: isDark ? brand.textDark : brand.textLight,
          },
          "#root": {
            backgroundColor: isDark ? brand.backgroundDark : brand.backgroundLight,
            color: isDark ? brand.textDark : brand.textLight,
            minHeight: "100%",
          },
          a: {
            color: "inherit",
            textDecoration: "none",
          },
          "a:visited": {
            color: "inherit",
            textDecoration: "none",
          },
          "a:hover": {
            textDecoration: "none",
          },
          "a:active": {
            textDecoration: "none",
          },
        },
      },
      MuiAppBar: {
        defaultProps: {
          elevation: 0,
          color: "transparent",
        },
        styleOverrides: {
          root: {
            backgroundColor: isDark ? brand.surfaceDark : brand.surfaceLight,
            color: isDark ? brand.textDark : brand.textLight,
            borderBottom: `1px solid ${isDark ? brand.borderDark : brand.borderLight}`,
            backgroundImage: "none",
          },
        },
      },
      MuiDrawer: {
        styleOverrides: {
          paper: {
            backgroundColor: isDark ? brand.surfaceElevatedDark : brand.surfaceLight,
            borderRight: `1px solid ${isDark ? brand.borderDark : brand.borderLight}`,
            backgroundImage: "none",
          },
        },
      },
      MuiToolbar: {
        styleOverrides: {
          root: {
            minHeight: 52,
            "@media (min-width: 600px)": {
              minHeight: 52,
            },
          },
        },
      },
      MuiListItemButton: {
        styleOverrides: {
          root: {
            borderRadius: 6,
            marginInline: 4,
            "&.Mui-selected": {
              backgroundColor: isDark ? "rgba(0, 194, 203, 0.14)" : "rgba(0, 194, 203, 0.12)",
              "&:hover": {
                backgroundColor: isDark ? "rgba(0, 194, 203, 0.2)" : "rgba(0, 194, 203, 0.18)",
              },
            },
            "&:hover": {
              backgroundColor: isDark ? "rgba(148, 163, 184, 0.08)" : "rgba(15, 23, 42, 0.04)",
            },
          },
        },
      },
      MuiButton: {
        defaultProps: {
          size: "small",
        },
        styleOverrides: {
          root: {
            borderRadius: 8,
            transition: "background-color 200ms ease, opacity 200ms ease",
          },
        },
      },
      MuiIconButton: {
        defaultProps: {
          size: "small",
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: "none",
          },
        },
      },
      MuiDivider: {
        styleOverrides: {
          root: {
            borderColor: isDark ? brand.borderDark : brand.borderLight,
          },
        },
      },
      MuiTableCell: {
        styleOverrides: {
          root: {
            padding: "1px",
            minWidth: "30px",
          },
        },
      },
      MuiButtonGroup: {
        defaultProps: {
          size: "small",
        },
      },
      MuiSvgIcon: {
        defaultProps: {
          fontSize: "small",
        },
      },
    },
  })
}
