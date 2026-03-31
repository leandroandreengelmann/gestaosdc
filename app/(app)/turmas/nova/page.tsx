import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { TurmaForm } from '../turma-form'

export default async function NovaTurmaPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')
  return <TurmaForm modo="criar" />
}
