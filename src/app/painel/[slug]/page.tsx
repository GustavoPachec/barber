import { redirect } from "next/navigation"

interface PanelOrganizationPageProps {
  params: {
    slug: string
  }
}

const PanelOrganizationPage = ({ params }: PanelOrganizationPageProps) => {
  redirect(`/painel/${params.slug}/dashboard`)
}

export default PanelOrganizationPage
