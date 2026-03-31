import { notFound, redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getDiaSemana } from '@/lib/utils/aula'
import { PresencaClient } from './presenca-client'

export default async function PresencaPage({
  params,
}: {
  params: Promise<{ turmaId: string; data: string }>
}) {
  const { turmaId, data } = await params
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const dateRegex = /^\d{4}-\d{2}-\d{2}$/
  if (!dateRegex.test(data)) notFound()

  const date = new Date(data + 'T12:00:00')
  const diaSemana = getDiaSemana(date)
  if (!diaSemana) notFound()

  // Verifica turma
  const { data: turma } = await supabase
    .from('turmas')
    .select('id, nome')
    .eq('id', turmaId)
    .single()
  if (!turma) notFound()

  // Busca ou cria aula
  let aula: { id: string; fechada: boolean } | null = null
  const { data: aulaExistente } = await supabase
    .from('aulas').select('id, fechada').eq('data', data).eq('turma_id', turmaId).single()

  if (aulaExistente) {
    aula = aulaExistente
  } else {
    const { data: novaAula } = await supabase
      .from('aulas')
      .insert({ data, dia_semana: diaSemana, turma_id: turmaId, created_by: user.id })
      .select('id, fechada').single()
    aula = novaAula
  }
  if (!aula) notFound()

  // Atletas da turma
  const { data: matriculados } = await supabase
    .from('atleta_turma')
    .select('atleta_id, atletas(id, nome, data_inscricao, ativo)')
    .eq('turma_id', turmaId)

  const atletas = (matriculados ?? [])
    .map((m: any) => m.atletas)
    .filter((a: any) => a?.ativo)
    .sort((a: any, b: any) => a.nome.localeCompare(b.nome))

  // Presenças existentes
  const { data: presencas } = await supabase
    .from('presencas').select('id, atleta_id, presente').eq('aula_id', aula.id)

  // Cria faltas para novos atletas
  const comPresenca = new Set(presencas?.map(p => p.atleta_id) ?? [])
  const semPresenca = atletas.filter((a: any) => !comPresenca.has(a.id))

  if (semPresenca.length > 0) {
    const { data: inseridas } = await supabase
      .from('presencas')
      .insert(semPresenca.map((a: any) => ({ aula_id: aula!.id, atleta_id: a.id, presente: false })))
      .select('id, atleta_id, presente')

    const presencasAtualizadas = [...(presencas ?? []), ...(inseridas ?? [])]

    return (
      <PresencaClient
        aulaId={aula.id} turmaId={turmaId} turmaNome={turma.nome}
        data={data} diaSemana={diaSemana} fechada={aula.fechada}
        atletas={atletas} presencas={presencasAtualizadas}
      />
    )
  }

  return (
    <PresencaClient
      aulaId={aula.id} turmaId={turmaId} turmaNome={turma.nome}
      data={data} diaSemana={diaSemana} fechada={aula.fechada}
      atletas={atletas} presencas={presencas ?? []}
    />
  )
}
