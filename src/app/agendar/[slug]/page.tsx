import { redirect } from "next/navigation"

interface LegacyPublicBookingPageProps {
  params: Promise<{
    slug: string
  }>
}

const LegacyPublicBookingPage = async (props: LegacyPublicBookingPageProps) => {
  const params = await props.params
  redirect(`/b/${params.slug}`)
}

export default LegacyPublicBookingPage
