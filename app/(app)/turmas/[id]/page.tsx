import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, PencilSimple, Clock, UserPlus } from '@phosphor-icons/react/dist/ssr'
import { createClient } from '@/lib/supabase/server'
import { DIA_SEMANA_LABEL, formatHorario } from '@/lib/utils/aula'
import type { DiaSemana } from '@/lib/supabase/types'
import { TurmaAtletasClient } from './turma-atletas-client'
import { TurmaToggleAtiva } from './turma-toggle-ativa'
import { TurmaDeletar } from './turma-deletar'

export default async function TurmaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: turma } = await supabase
    .from('turmas')
    .select('*, turma_horarios(id, dia_semana, horario)')
    .eq('id', id)
    .single()

  if (!turma) notFound()

  // Atletas matriculados
  const { data: matriculados } = await supabase
    .from('atleta_turma')
    .select('atleta_id, atletas(id, nome, ativo)')
    .eq('turma_id', id)

  // Todos atletas ativos para o modal de matricular
  const { data: todosAtletas } = await supabase
    .from('atletas')
    .select('id, nome')
    .eq('ativo', true)
    .order('nome')

  const idsMatriculados = new Set(matriculados?.map(m => m.atleta_id) ?? [])
  const atletasDisponiveis = (todosAtletas ?? []).filter(a => !idsMatriculados.has(a.id))

  const horarios = turma.turma_horarios.sort((a: any, b: any) =>
    ['segunda','terca','quarta','quinta','sexta','sabado'].indexOf(a.dia_semana) -
    ['segunda','terca','quarta','quinta','sexta','sabado'].indexOf(b.dia_semana)
  )

  return (
    <div className="flex flex-col min-h-full bg-gray-50">
      {/* Header */}
      <div className="bg-gray-900 px-4 pt-12 pb-5">
        <div className="flex items-center justify-between mb-4">
          <Link href="/turmas" className="text-gray-400 active:text-white transition">
            <ArrowLeft size={22} weight="duotone" />
          </Link>
          <Link href={`/turmas/${id}/editar`} className="flex items-center gap-1.5 text-gray-300 text-sm font-medium active:text-white transition">
            <PencilSimple size={16} weight="duotone" />
            Editar
          </Link>
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-white font-bold text-xl">{turma.nome}</h1>
            <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${turma.ativa ? 'bg-green-500/20 text-green-400' : 'bg-gray-600 text-gray-300'}`}>
              {turma.ativa ? 'Ativa' : 'Inativa'}
            </span>
          </div>
          {turma.descricao && <p className="text-gray-400 text-sm mt-1">{turma.descricao}</p>}
        </div>
      </div>

      <div className="px-4 py-4 flex flex-col gap-4">
        {/* Horários */}
        <div className="bg-white rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <Clock size={18} weight="duotone" className="text-[#c0392b]" />
            <h3 className="font-semibold text-gray-800 text-sm">Horários</h3>
          </div>
          {horarios.length === 0 ? (
            <p className="text-gray-400 text-sm">Nenhum horário definido</p>
          ) : (
            <div className="flex flex-col gap-2">
              {horarios.map((h: any) => (
                <div key={h.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                  <span className="text-sm text-gray-700 font-medium">
                    {DIA_SEMANA_LABEL[h.dia_semana as DiaSemana]}
                  </span>
                  <span className="text-sm font-bold text-[#c0392b]">{formatHorario(h.horario)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Atletas */}
        <TurmaAtletasClient
          turmaId={id}
          matriculados={(matriculados ?? []).map(m => ({ ...(m.atletas as any) }))}
          disponiveis={atletasDisponiveis}
        />

        {/* Ativar/Desativar turma */}
        <TurmaToggleAtiva turmaId={id} ativa={turma.ativa} />

        {/* Excluir turma */}
        <TurmaDeletar turmaId={id} turmaNome={turma.nome} />

        <div className="h-4" />
      </div>
    </div>
  )
}
