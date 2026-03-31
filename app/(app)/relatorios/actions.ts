'use server'

import { createClient } from '@/lib/supabase/server'

type ResultadoAtleta = {
  nome: string
  presencas: number
  totalAulas: number
  percentual: number
}

export async function buscarRelatorioAction(
  dataInicio: string,
  dataFim: string,
  turmaId: string | null
): Promise<{ atletas: ResultadoAtleta[]; totalAulas: number }> {
  const supabase = await createClient()

  // ── Modo: turma específica ──────────────────────────────────────────────
  if (turmaId) {
    const { data: aulas } = await supabase
      .from('aulas')
      .select('id')
      .eq('turma_id', turmaId)
      .gte('data', dataInicio)
      .lte('data', dataFim)

    const totalAulas = aulas?.length ?? 0
    if (totalAulas === 0) return { atletas: [], totalAulas: 0 }

    const aulaIds = aulas!.map(a => a.id)

    // Atletas matriculados na turma
    const { data: matriculados } = await supabase
      .from('atleta_turma')
      .select('atleta_id, atletas(id, nome, ativo)')
      .eq('turma_id', turmaId)

    const atletasDaTurma = (matriculados ?? [])
      .map((m: any) => m.atletas)
      .filter((a: any) => a?.ativo)
      .sort((a: any, b: any) => a.nome.localeCompare(b.nome))

    if (atletasDaTurma.length === 0) return { atletas: [], totalAulas }

    // Presenças no período
    const { data: presencas } = await supabase
      .from('presencas')
      .select('atleta_id')
      .in('aula_id', aulaIds)
      .eq('presente', true)

    const presencaCount = (presencas ?? []).reduce<Record<string, number>>((acc, p) => {
      acc[p.atleta_id] = (acc[p.atleta_id] ?? 0) + 1
      return acc
    }, {})

    const resultado = atletasDaTurma.map((a: any) => {
      const qtd = presencaCount[a.id] ?? 0
      return {
        nome: a.nome,
        presencas: qtd,
        totalAulas,
        percentual: Math.round((qtd / totalAulas) * 100),
      }
    }).sort((a: any, b: any) => b.percentual - a.percentual)

    return { atletas: resultado, totalAulas }
  }

  // ── Modo: todas as turmas ───────────────────────────────────────────────
  // Cada atleta tem o seu próprio totalAulas baseado nas turmas em que está

  // Todas as aulas do período agrupadas por turma
  const { data: todasAulas } = await supabase
    .from('aulas')
    .select('id, turma_id')
    .gte('data', dataInicio)
    .lte('data', dataFim)

  if (!todasAulas?.length) return { atletas: [], totalAulas: 0 }

  // Mapa: turma_id → lista de aula_ids
  const aulasPorTurma = (todasAulas).reduce<Record<string, string[]>>((acc, a) => {
    if (!a.turma_id) return acc
    if (!acc[a.turma_id]) acc[a.turma_id] = []
    acc[a.turma_id].push(a.id)
    return acc
  }, {})

  // Todos atletas ativos com suas turmas
  const { data: atletas } = await supabase
    .from('atletas')
    .select('id, nome')
    .eq('ativo', true)
    .order('nome')

  if (!atletas?.length) return { atletas: [], totalAulas: 0 }

  // Matrículas de todos os atletas
  const { data: matriculas } = await supabase
    .from('atleta_turma')
    .select('atleta_id, turma_id')

  // Mapa: atleta_id → set de turma_ids
  const turmasDoAtleta = (matriculas ?? []).reduce<Record<string, Set<string>>>((acc, m) => {
    if (!acc[m.atleta_id]) acc[m.atleta_id] = new Set()
    acc[m.atleta_id].add(m.turma_id)
    return acc
  }, {})

  // Todas as presenças do período
  const todosAulaIds = todasAulas.map(a => a.id)
  const { data: presencas } = await supabase
    .from('presencas')
    .select('atleta_id, aula_id')
    .in('aula_id', todosAulaIds)
    .eq('presente', true)

  // Mapa: atleta_id → set de aula_ids com presença
  const presencasDoAtleta = (presencas ?? []).reduce<Record<string, Set<string>>>((acc, p) => {
    if (!acc[p.atleta_id]) acc[p.atleta_id] = new Set()
    acc[p.atleta_id].add(p.aula_id)
    return acc
  }, {})

  const resultado = atletas.map(atleta => {
    const turmas = turmasDoAtleta[atleta.id] ?? new Set()

    // Total de aulas possíveis = aulas das turmas em que está matriculado
    const aulasPossiveis = new Set<string>()
    turmas.forEach(tid => {
      (aulasPorTurma[tid] ?? []).forEach(aid => aulasPossiveis.add(aid))
    })

    const totalAtleta = aulasPossiveis.size
    const presentes = presencasDoAtleta[atleta.id]
      ? [...aulasPossiveis].filter(aid => presencasDoAtleta[atleta.id].has(aid)).length
      : 0

    return {
      nome: atleta.nome,
      presencas: presentes,
      totalAulas: totalAtleta,
      percentual: totalAtleta > 0 ? Math.round((presentes / totalAtleta) * 100) : 0,
    }
  })
    .filter(a => a.totalAulas > 0) // remove atletas sem turma no período
    .sort((a, b) => b.percentual - a.percentual)

  // totalAulas no modo geral = média informativa (não usado para cálculo)
  const maxAulas = Math.max(...resultado.map(r => r.totalAulas), 0)

  return { atletas: resultado, totalAulas: maxAulas }
}
