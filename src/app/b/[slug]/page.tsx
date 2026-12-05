import type { Metadata } from "next"
import PublicBarbershopPage, {
  getPublicBarbershopBySlug,
} from "@/src/components/booking/public-barbershop-page"

interface PublicBookingPageProps {
  params: Promise<{
    slug: string
  }>
}

export const generateMetadata = async (
  props: PublicBookingPageProps,
): Promise<Metadata> => {
  const params = await props.params
  const organization = await getPublicBarbershopBySlug(params.slug)

  if (!organization) {
    return { title: "Barbearia não encontrada" }
  }

  return {
    title: `${organization.name} | Agendamento online`,
    description: organization.description ?? undefined,
  }
}

const PublicBookingPage = async (props: PublicBookingPageProps) => {
  const params = await props.params
  return <PublicBarbershopPage slug={params.slug} />
}

export default PublicBookingPage
