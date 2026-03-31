'use server'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { DIAS_SEMANA } from '@/lib/utils/aula'
import type { DiaSemana } from '@/lib/supabase/types'

export async function criarTurmaAction(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autenticado' }

  const nome = (formData.get('nome') as string).trim()
  const descricao = (formData.get('descricao') as string).trim() || null

  const { data: turma, error } = await supabase
    .from('turmas')
    .insert({ nome, descricao, created_by: user.id })
    .select('id')
    .single()

  if (error) return { error: error.message }

  // Salva horários
  const horarios: { turma_id: string; dia_semana: DiaSemana; horario: string }[] = []
  for (const dia of DIAS_SEMANA) {
    const ativo = formData.get(`dia_${dia}`) === 'on'
    const horario = formData.get(`horario_${dia}`) as string
    if (ativo && horario) {
      horarios.push({ turma_id: turma.id, dia_semana: dia, horario })
    }
  }

  if (horarios.length > 0) {
    await supabase.from('turma_horarios').insert(horarios)
  }

  redirect(`/turmas/${turma.id}`)
}

export async function editarTurmaAction(id: string, formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autenticado' }

  const nome = (formData.get('nome') as string).trim()
  const descricao = (formData.get('descricao') as string).trim() || null

  const { error } = await supabase
    .from('turmas')
    .update({ nome, descricao })
    .eq('id', id)

  if (error) return { error: error.message }

  // Recria horários do zero
  await supabase.from('turma_horarios').delete().eq('turma_id', id)

  const horarios: { turma_id: string; dia_semana: DiaSemana; horario: string }[] = []
  for (const dia of DIAS_SEMANA) {
    const ativo = formData.get(`dia_${dia}`) === 'on'
    const horario = formData.get(`horario_${dia}`) as string
    if (ativo && horario) {
      horarios.push({ turma_id: id, dia_semana: dia, horario })
    }
  }

  if (horarios.length > 0) {
    await supabase.from('turma_horarios').insert(horarios)
  }

  revalidatePath(`/turmas/${id}`)
  redirect(`/turmas/${id}`)
}

export async function toggleTurmaAtivaAction(id: string, ativa: boolean) {
  const supabase = await createClient()
  const { error } = await supabase.from('turmas').update({ ativa: !ativa }).eq('id', id)
  if (error) return { error: error.message }
  revalidatePath('/turmas')
  revalidatePath(`/turmas/${id}`)
  return { success: true }
}

export async function deletarTurmaAction(id: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autenticado' }

  // Deleta em cascata: presenças → aulas → horários → matrículas → turma
  const { data: aulas } = await supabase.from('aulas').select('id').eq('turma_id', id)
  const aulaIds = (aulas ?? []).map(a => a.id)
  if (aulaIds.length > 0) {
    await supabase.from('presencas').delete().in('aula_id', aulaIds)
    await supabase.from('aulas').delete().eq('turma_id', id)
  }
  await supabase.from('turma_horarios').delete().eq('turma_id', id)
  await supabase.from('atleta_turma').delete().eq('turma_id', id)

  const { error } = await supabase.from('turmas').delete().eq('id', id)
  if (error) return { error: error.message }

  redirect('/turmas')
}

export async function matricularAtletaAction(turmaId: string, atletaId: string) {
  const supabase = await createClient()
  await supabase.from('atleta_turma').insert({ turma_id: turmaId, atleta_id: atletaId })
  revalidatePath(`/turmas/${turmaId}`)
  return { success: true }
}

export async function removerAtletaTurmaAction(turmaId: string, atletaId: string) {
  const supabase = await createClient()
  await supabase.from('atleta_turma').delete()
    .eq('turma_id', turmaId).eq('atleta_id', atletaId)
  revalidatePath(`/turmas/${turmaId}`)
  return { success: true }
}
