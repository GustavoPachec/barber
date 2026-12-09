"use client"

import { LogOutIcon } from "lucide-react"
import { useRouter } from "next/navigation"
import { Button } from "@/src/app/_components/ui/button"
import { signOut } from "@/src/lib/auth/client"

const ClientSignOutButton = () => {
  const router = useRouter()

  const handleSignOut = async () => {
    await signOut()
    router.push("/")
    router.refresh()
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      className="gap-2 text-muted-foreground hover:text-foreground"
      onClick={handleSignOut}
    >
      <LogOutIcon className="h-4 w-4" />
      Sair
    </Button>
  )
}

export default ClientSignOutButton
