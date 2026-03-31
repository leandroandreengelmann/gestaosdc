import { notFound, redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { TurmaForm } from '../../turma-form'

export default async function EditarTurmaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: turma } = await supabase
    .from('turmas')
    .select('*, turma_horarios(*)')
    .eq('id', id)
    .single()

  if (!turma) notFound()

  return (
    <TurmaForm
      modo="editar"
      turmaId={turma.id}
      nome={turma.nome}
      descricao={turma.descricao}
      horarios={turma.turma_horarios}
    />
  )
}
