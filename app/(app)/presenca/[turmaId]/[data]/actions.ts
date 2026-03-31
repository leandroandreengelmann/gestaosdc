'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function togglePresencaAction(
  aulaId: string, atletaId: string, presencaId: string | null,
  presenteAtual: boolean, turmaId: string, data: string
) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autenticado' }

  if (presencaId) {
    const { error } = await supabase.from('presencas').update({
      presente: !presenteAtual, marcado_por: user.id, marcado_em: new Date().toISOString(),
    }).eq('id', presencaId)
    if (error) return { error: error.message }
  } else {
    const { error } = await supabase.from('presencas').insert({
      aula_id: aulaId, atleta_id: atletaId, presente: true,
      marcado_por: user.id, marcado_em: new Date().toISOString(),
    })
    if (error) return { error: error.message }
  }

  revalidatePath(`/presenca/${turmaId}/${data}`)
  return { success: true }
}

export async function fecharAulaAction(aulaId: string, turmaId: string, data: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autenticado' }

  const { error } = await supabase.from('aulas').update({
    fechada: true, fechada_por: user.id, fechada_em: new Date().toISOString(),
  }).eq('id', aulaId)

  if (error) return { error: error.message }

  revalidatePath(`/presenca/${turmaId}/${data}`)
  return { success: true }
}
