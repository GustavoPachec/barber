"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useRef } from "react"

interface FanOpenLinkProps {
  href: string
  children: React.ReactNode
  className?: string
  direction?: "left" | "right"
}

const TRANSITION_MS = 520

export const FanOpenLink = ({
  href,
  children,
  className,
  direction = "right",
}: FanOpenLinkProps) => {
  const router = useRouter()
  const opening = useRef(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current)
    }
  }, [])

  const handleClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault()
    if (opening.current) return

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      router.push(href)
      return
    }

    opening.current = true
    window.dispatchEvent(
      new CustomEvent("auth:stage-transition", { detail: { direction } }),
    )
    timer.current = setTimeout(() => router.push(href), TRANSITION_MS)
  }

  return (
    <Link href={href} onClick={handleClick} className={className}>
      {children}
    </Link>
  )
}

export default FanOpenLink
