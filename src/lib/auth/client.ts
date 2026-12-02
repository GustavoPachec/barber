"use client"

import { createAuthClient } from "better-auth/react"

export const authClient = createAuthClient({
  basePath: "/api/better-auth",
})

export const { signIn, signOut, signUp, useSession } = authClient
