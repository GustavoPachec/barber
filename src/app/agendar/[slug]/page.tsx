import { redirect } from "next/navigation"

interface LegacyPublicBookingPageProps {
  params: {
    slug: string
  }
}

const LegacyPublicBookingPage = ({
  params,
}: LegacyPublicBookingPageProps) => {
  redirect(`/b/${params.slug}`)
}

export default LegacyPublicBookingPage
