import { notFound, redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { AtletaForm } from '../../atleta-form'

export default async function EditarAtletaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: atleta } = await supabase
    .from('atletas')
    .select('*')
    .eq('id', id)
    .single()

  if (!atleta) notFound()

  return <AtletaForm modo="edicao" atleta={atleta} />
}
