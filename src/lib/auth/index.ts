import { betterAuth } from "better-auth"
import { drizzleAdapter } from "better-auth/adapters/drizzle"
import { nextCookies } from "better-auth/next-js"
import { username } from "better-auth/plugins"
import { db } from "@/src/lib/db"
import {
  authAccounts,
  authSessions,
  authUsers,
  authVerifications,
} from "@/src/lib/db/schema"

const secret = process.env.BETTER_AUTH_SECRET
const baseURL = process.env.BETTER_AUTH_URL ?? "http://localhost:3000"
const googleClientId = process.env.GOOGLE_CLIENT_ID
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET

if (!secret) {
  throw new Error("BETTER_AUTH_SECRET is not set")
}

export const auth = betterAuth({
  appName: "FSW Barber",
  baseURL,
  basePath: "/api/better-auth",
  secret,
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: {
      user: authUsers,
      session: authSessions,
      account: authAccounts,
      verification: authVerifications,
    },
  }),
  emailAndPassword: {
    enabled: true,
    autoSignIn: true,
  },
  socialProviders:
    googleClientId && googleClientSecret
      ? {
          google: {
            clientId: googleClientId,
            clientSecret: googleClientSecret,
          },
        }
      : undefined,
  trustedOrigins: [
    baseURL,
    process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  ],
  plugins: [nextCookies(), username()],
})
