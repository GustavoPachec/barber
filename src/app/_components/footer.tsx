import { ScissorsIcon } from "lucide-react"

const Footer = () => {
  return (
    <footer className="border-t border-border/60 bg-background/80 backdrop-blur transition-colors duration-200">
      <div className="mx-auto flex max-w-7xl items-center justify-center gap-2 px-4 py-4 text-sm text-muted-foreground">
        <ScissorsIcon className="h-3.5 w-3.5" />
        <span>
          © {new Date().getFullYear()}{" "}
          <span className="font-semibold text-foreground">FSW Barber</span>
        </span>
      </div>
    </footer>
  )
}

export default Footer
