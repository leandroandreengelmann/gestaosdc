import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { RelatoriosClient } from './relatorios-client'

export default async function RelatoriosPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: turmas } = await supabase
    .from('turmas')
    .select('id, nome')
    .eq('ativa', true)
    .order('nome')

  return <RelatoriosClient turmas={turmas ?? []} />
}
