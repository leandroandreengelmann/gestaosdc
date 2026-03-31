import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { AtletaForm } from '../atleta-form'

export default async function NovoAtletaPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  return <AtletaForm modo="cadastro" />
}
