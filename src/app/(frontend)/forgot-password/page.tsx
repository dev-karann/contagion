import { redirect } from 'next/navigation'

interface ForgotPasswordPageProps {
  searchParams: Promise<{
    token?: string
    email?: string
  }>
}

export default async function ForgotPasswordPage({ searchParams }: ForgotPasswordPageProps) {
  const resolved = await searchParams
  const query = new URLSearchParams()
  if (resolved?.token) query.set('token', resolved.token)
  if (resolved?.email) query.set('email', resolved.email)

  const queryString = query.toString()
  redirect(`/reset-password${queryString ? `?${queryString}` : ''}`)
}
