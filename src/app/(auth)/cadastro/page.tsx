import { redirect } from "next/navigation"
import SignUpForm from "@/src/components/auth/sign-up-form"
import { getSession } from "@/src/lib/auth/session"

const OwnerSignUpPage = async () => {
  const session = await getSession()

  if (session?.user) {
    redirect("/painel")
  }

  return <SignUpForm />
}

export default OwnerSignUpPage
