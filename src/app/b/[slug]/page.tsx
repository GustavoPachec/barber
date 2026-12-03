import type { Metadata } from "next"
import PublicBarbershopPage, {
  getPublicBarbershopBySlug,
} from "@/src/components/booking/public-barbershop-page"

interface PublicBookingPageProps {
  params: {
    slug: string
  }
}

export const generateMetadata = async ({
  params,
}: PublicBookingPageProps): Promise<Metadata> => {
  const organization = await getPublicBarbershopBySlug(params.slug)

  if (!organization) {
    return { title: "Barbearia não encontrada" }
  }

  return {
    title: `${organization.name} | Agendamento online`,
    description: organization.description ?? undefined,
  }
}

const PublicBookingPage = ({ params }: PublicBookingPageProps) => {
  return <PublicBarbershopPage slug={params.slug} />
}

export default PublicBookingPage
