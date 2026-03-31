'use server'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export async function editarAtletaAction(id: string, formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autenticado' }

  const { error } = await supabase
    .from('atletas')
    .update({
      nome: (formData.get('nome') as string).trim(),
      documento: (formData.get('documento') as string).trim(),
      data_nascimento: formData.get('data_nascimento') as string,
      data_inscricao: formData.get('data_inscricao') as string,
      endereco: (formData.get('endereco') as string).trim(),
      telefone1: (formData.get('telefone1') as string).trim(),
      telefone2: (formData.get('telefone2') as string).trim() || null,
      emergencia_nome: (formData.get('emergencia_nome') as string).trim(),
      emergencia_parentesco: (formData.get('emergencia_parentesco') as string).trim(),
      emergencia_telefone: (formData.get('emergencia_telefone') as string).trim(),
      usa_medicacao: formData.get('usa_medicacao') === 'true',
      tem_alergia: formData.get('tem_alergia') === 'true',
      faixa: (formData.get('faixa') as string).trim() || null,
    })
    .eq('id', id)

  if (error) return { error: error.message }

  redirect(`/atletas/${id}`)
}
