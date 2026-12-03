import type { workingHours } from "@/src/lib/db/schema"
import { updateWorkingHours } from "@/src/modules/professionals/actions"

interface WorkingHoursFormProps {
  professionalId: string
  hours: (typeof workingHours.$inferSelect)[]
}

const weekdays = [
  "Domingo",
  "Segunda",
  "Terça",
  "Quarta",
  "Quinta",
  "Sexta",
  "Sábado",
]

const toTimeInput = (value: string | null | undefined) =>
  value ? value.slice(0, 5) : ""

const WorkingHoursForm = ({ professionalId, hours }: WorkingHoursFormProps) => {
  return (
    <form action={updateWorkingHours} className="space-y-4">
      <input type="hidden" name="professionalId" value={professionalId} />

      <div className="space-y-3">
        {weekdays.map((weekday, index) => {
          const current = hours.find((hour) => hour.weekday === index)

          return (
            <div
              key={weekday}
              className="grid gap-3 rounded-lg border border-border/60 p-3 sm:grid-cols-[120px_1fr]"
            >
              <label className="flex items-center gap-2 text-sm font-medium">
                <input
                  type="checkbox"
                  name={`weekday-${index}-active`}
                  defaultChecked={current?.isActive ?? false}
                  className="h-4 w-4 rounded border-input"
                />
                {weekday}
              </label>

              <div className="grid gap-2 sm:grid-cols-4">
                <div className="space-y-1">
                  <span className="text-[11px] text-muted-foreground">
                    Início
                  </span>
                  <input
                    type="time"
                    name={`weekday-${index}-start`}
                    defaultValue={toTimeInput(current?.startTime) || "09:00"}
                    className="flex h-9 w-full rounded-md border border-input bg-background px-2 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <span className="text-[11px] text-muted-foreground">Fim</span>
                  <input
                    type="time"
                    name={`weekday-${index}-end`}
                    defaultValue={toTimeInput(current?.endTime) || "19:00"}
                    className="flex h-9 w-full rounded-md border border-input bg-background px-2 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <span className="text-[11px] text-muted-foreground">
                    Pausa início
                  </span>
                  <input
                    type="time"
                    name={`weekday-${index}-breakStart`}
                    defaultValue={toTimeInput(current?.breakStart) || "12:00"}
                    className="flex h-9 w-full rounded-md border border-input bg-background px-2 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <span className="text-[11px] text-muted-foreground">
                    Pausa fim
                  </span>
                  <input
                    type="time"
                    name={`weekday-${index}-breakEnd`}
                    defaultValue={toTimeInput(current?.breakEnd) || "13:00"}
                    className="flex h-9 w-full rounded-md border border-input bg-background px-2 text-sm"
                  />
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <button
        type="submit"
        className="inline-flex h-10 w-full items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
      >
        Salvar horários
      </button>
    </form>
  )
}

export default WorkingHoursForm
