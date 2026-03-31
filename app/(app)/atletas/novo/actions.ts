'use server'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export async function cadastrarAtletaAction(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autenticado' }

  const nome = (formData.get('nome') as string).trim()
  const documento = (formData.get('documento') as string).trim()
  const data_nascimento = formData.get('data_nascimento') as string
  const data_inscricao = formData.get('data_inscricao') as string
  const endereco = (formData.get('endereco') as string).trim()
  const telefone1 = (formData.get('telefone1') as string).trim()
  const telefone2 = (formData.get('telefone2') as string).trim() || null
  const emergencia_nome = (formData.get('emergencia_nome') as string).trim()
  const emergencia_parentesco = (formData.get('emergencia_parentesco') as string).trim()
  const emergencia_telefone = (formData.get('emergencia_telefone') as string).trim()
  const usa_medicacao = formData.get('usa_medicacao') === 'true'
  const tem_alergia = formData.get('tem_alergia') === 'true'
  const faixa = (formData.get('faixa') as string).trim() || null

  const { data, error } = await supabase
    .from('atletas')
    .insert({
      nome, documento, data_nascimento, data_inscricao,
      endereco, telefone1, telefone2,
      emergencia_nome, emergencia_parentesco, emergencia_telefone,
      usa_medicacao, tem_alergia, faixa,
      ativo: true,
      created_by: user.id,
    })
    .select('id')
    .single()

  if (error) return { error: error.message }

  redirect(`/atletas/${data.id}`)
}
