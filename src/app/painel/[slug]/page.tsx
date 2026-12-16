import { redirect } from "next/navigation"

interface PanelOrganizationPageProps {
  params: Promise<{
    slug: string
  }>
}

const PanelOrganizationPage = async (props: PanelOrganizationPageProps) => {
  const params = await props.params
  redirect(`/painel/${params.slug}/dashboard`)
}

export default PanelOrganizationPage
