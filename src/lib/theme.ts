import type { CSSProperties } from "react"

export const THEME_PRESETS = [
  {
    key: "violet",
    name: "Violeta",
    description: "Moderno e marcante",
    primary: "263 90% 66%",
    secondary: "224 12% 15%",
    accent: "224 12% 18%",
    swatch: "#8b5cf6",
  },
  {
    key: "ocean",
    name: "Oceano",
    description: "Limpo e confiável",
    primary: "199 89% 55%",
    secondary: "215 28% 15%",
    accent: "210 22% 20%",
    swatch: "#0ea5e9",
  },
  {
    key: "rose",
    name: "Rosé",
    description: "Elegante e caloroso",
    primary: "330 81% 62%",
    secondary: "330 14% 16%",
    accent: "330 12% 22%",
    swatch: "#ec4899",
  },
] as const

export type ThemeKey = (typeof THEME_PRESETS)[number]["key"]

export const DEFAULT_THEME_KEY: ThemeKey = "violet"

export const getThemePreset = (key?: string | null) =>
  THEME_PRESETS.find((preset) => preset.key === key) ?? THEME_PRESETS[0]

export const themeColorsOf = (key?: string | null) => {
  const preset = getThemePreset(key)

  return {
    primaryColor: preset.primary,
    secondaryColor: preset.secondary,
    accentColor: preset.accent,
  }
}

interface ThemeColors {
  primaryColor?: string | null
  secondaryColor?: string | null
  accentColor?: string | null
}

export const findThemeKey = (colors: ThemeColors): ThemeKey =>
  THEME_PRESETS.find((preset) => preset.primary === colors.primaryColor)?.key ??
  DEFAULT_THEME_KEY

export const organizationThemeStyle = (colors: ThemeColors): CSSProperties => {
  const preset = getThemePreset(findThemeKey(colors))

  return {
    "--primary": colors.primaryColor || preset.primary,
    "--ring": colors.primaryColor || preset.primary,
    "--secondary": colors.secondaryColor || preset.secondary,
    "--accent": colors.accentColor || preset.accent,
  } as CSSProperties
}
