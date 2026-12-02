import { redirect } from "next/navigation"
import SignInForm from "@/src/components/auth/sign-in-form"
import { getSession } from "@/src/lib/auth/session"

const SignInPage = async () => {
  const session = await getSession()

  if (session?.user) {
    redirect("/dashboard")
  }

  return <SignInForm />
}

export default SignInPage
