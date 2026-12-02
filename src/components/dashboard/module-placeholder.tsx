import { ConstructionIcon } from "lucide-react"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/src/app/_components/ui/card"

interface ModulePlaceholderProps {
  title: string
  description: string
}

const ModulePlaceholder = ({ title, description }: ModulePlaceholderProps) => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>

      <Card className="border-dashed">
        <CardHeader>
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
            <ConstructionIcon className="h-5 w-5 text-primary" />
          </div>
          <CardTitle className="text-lg">Em construção</CardTitle>
          <CardDescription>
            Este módulo será implementado na próxima fase do roadmap.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            A fundação de autenticação, organizações e permissões já está ativa.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}

export default ModulePlaceholder
