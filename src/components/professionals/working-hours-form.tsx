import { Button } from "@/src/app/_components/ui/button"
import { Input } from "@/src/app/_components/ui/input"
import { Label } from "@/src/app/_components/ui/label"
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
              <Label className="flex items-center gap-2 text-sm font-medium">
                <input
                  type="checkbox"
                  name={`weekday-${index}-active`}
                  defaultChecked={current?.isActive ?? false}
                  className="h-4 w-4 rounded border-input accent-primary"
                />
                {weekday}
              </Label>

              <div className="grid gap-2 sm:grid-cols-4">
                <div className="space-y-1">
                  <span className="text-[11px] text-muted-foreground">
                    Início
                  </span>
                  <Input
                    type="time"
                    name={`weekday-${index}-start`}
                    defaultValue={toTimeInput(current?.startTime) || "09:00"}
                    className="h-9 px-2"
                  />
                </div>
                <div className="space-y-1">
                  <span className="text-[11px] text-muted-foreground">Fim</span>
                  <Input
                    type="time"
                    name={`weekday-${index}-end`}
                    defaultValue={toTimeInput(current?.endTime) || "19:00"}
                    className="h-9 px-2"
                  />
                </div>
                <div className="space-y-1">
                  <span className="text-[11px] text-muted-foreground">
                    Pausa início
                  </span>
                  <Input
                    type="time"
                    name={`weekday-${index}-breakStart`}
                    defaultValue={toTimeInput(current?.breakStart) || "12:00"}
                    className="h-9 px-2"
                  />
                </div>
                <div className="space-y-1">
                  <span className="text-[11px] text-muted-foreground">
                    Pausa fim
                  </span>
                  <Input
                    type="time"
                    name={`weekday-${index}-breakEnd`}
                    defaultValue={toTimeInput(current?.breakEnd) || "13:00"}
                    className="h-9 px-2"
                  />
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <Button type="submit" className="w-full">
        Salvar horários
      </Button>
    </form>
  )
}

export default WorkingHoursForm
