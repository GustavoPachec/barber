import { getThemePreset, THEME_PRESETS } from "@/src/lib/theme"
import { RadioGroupItem } from "@/src/app/_components/ui/radio-group"

interface ThemePickerProps {
  selected?: string | null
  name?: string
}

export const ThemePicker = ({ selected, name = "theme" }: ThemePickerProps) => {
  const activeKey = getThemePreset(selected).key

  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {THEME_PRESETS.map((preset) => (
        <label key={preset.key} className="cursor-pointer">
          <RadioGroupItem
            name={name}
            value={preset.key}
            defaultChecked={preset.key === activeKey}
            className="peer sr-only"
          />
          <div className="rounded-xl border border-border/60 bg-card/40 p-3 transition-colors hover:border-primary/40 peer-checked:border-primary peer-checked:ring-2 peer-checked:ring-primary/30">
            <div className="flex gap-1.5">
              {[preset.primary, preset.secondary, preset.accent].map(
                (color) => (
                  <span
                    key={color}
                    className="h-6 w-6 rounded-full border border-white/10"
                    style={{ backgroundColor: `hsl(${color})` }}
                  />
                ),
              )}
            </div>
            <p className="mt-2 text-sm font-semibold">{preset.name}</p>
            <p className="text-xs text-muted-foreground">
              {preset.description}
            </p>
          </div>
        </label>
      ))}
    </div>
  )
}

export default ThemePicker
