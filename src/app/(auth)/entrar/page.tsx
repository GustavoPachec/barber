import { redirect } from "next/navigation"
import SignInForm from "@/src/components/auth/sign-in-form"
import { getSession, listUserMemberships } from "@/src/lib/auth/session"

const SignInPage = async () => {
  const session = await getSession()

  if (session?.user) {
    const memberships = await listUserMemberships(session.user.id)

    redirect(memberships.length > 0 ? "/painel" : "/criar-barbearia")
  }

  return <SignInForm />
}

export default SignInPage
