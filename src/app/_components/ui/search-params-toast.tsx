"use client"

import { useEffect } from "react"
import { useSearchParams, useRouter, usePathname } from "next/navigation"
import { toast } from "sonner"

interface SearchParamsToastProps {
  successMessage?: string
  errorMessages?: Record<string, string>
}

export const SearchParamsToast = ({
  successMessage,
  errorMessages,
}: SearchParamsToastProps) => {
  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    const success = searchParams.get("success")
    const error = searchParams.get("error")

    if (!success && !error) return

    if (success && successMessage) {
      toast.success(successMessage)
    } else if (error && errorMessages?.[error]) {
      toast.error(errorMessages[error])
    } else if (error) {
      toast.error("Ocorreu um erro. Tente novamente.")
    }

    const next = new URLSearchParams(searchParams.toString())
    next.delete("success")
    next.delete("error")
    const query = next.toString()
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false })
  }, [searchParams, successMessage, errorMessages, router, pathname])

  return null
}
