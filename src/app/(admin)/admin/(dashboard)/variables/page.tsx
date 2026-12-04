import React from 'react'
import { getGlobalVariablesAction } from '@/app/(admin)/_actions/variableActions'
import { VariablesManagerClient } from './_components/VariablesManagerClient'

export const metadata = {
  title: 'Global Variables & Fixed Values | Studio Incubator Admin',
  description:
    'Manage fixed URLs, institute campus details, social profiles, and template tokens across all automated email journeys, blogs, and candidate portals.',
}

export default async function GlobalVariablesAdminPage() {
  const res = await getGlobalVariablesAction()

  return <VariablesManagerClient initialVariables={res.variables} />
}
