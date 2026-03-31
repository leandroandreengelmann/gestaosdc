import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { NovoAdminForm } from './novo-admin-form'

export default async function NovoAdminPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')
  return <NovoAdminForm />
}
