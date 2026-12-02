"use client"

import { LogOutIcon } from "lucide-react"
import { useRouter } from "next/navigation"
import { Button } from "@/src/app/_components/ui/button"
import { signOut } from "@/src/lib/auth/client"

const SignOutButton = () => {
  const router = useRouter()

  const handleSignOut = async () => {
    await signOut()
    router.push("/sign-in")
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
      <span className="hidden sm:inline">Sair</span>
    </Button>
  )
}

export default SignOutButton
