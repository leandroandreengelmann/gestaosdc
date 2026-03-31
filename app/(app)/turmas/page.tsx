import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Plus, Users, Clock } from '@phosphor-icons/react/dist/ssr'
import { createClient } from '@/lib/supabase/server'
import { DIA_SEMANA_LABEL, formatHorario } from '@/lib/utils/aula'
import type { DiaSemana } from '@/lib/supabase/types'

export default async function TurmasPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: turmas } = await supabase
    .from('turmas')
    .select('*, turma_horarios(dia_semana, horario)')
    .order('nome')

  const { data: counts } = await supabase
    .from('atleta_turma')
    .select('turma_id')

  const countMap = (counts ?? []).reduce<Record<string, number>>((acc, r) => {
    acc[r.turma_id] = (acc[r.turma_id] ?? 0) + 1
    return acc
  }, {})

  return (
    <div className="flex flex-col min-h-full">
      <div className="bg-gray-900 px-5 pt-12 pb-5">
        <h1 className="text-white font-bold text-xl">Turmas</h1>
        <p className="text-gray-400 text-sm mt-0.5">{turmas?.filter(t => t.ativa).length ?? 0} ativas</p>
      </div>

      <div className="px-4 py-4 flex flex-col gap-3">
        {!turmas?.length ? (
          <div className="flex flex-col items-center justify-center py-16 text-gray-400">
            <Users size={40} weight="duotone" className="mb-2" />
            <p className="text-sm">Nenhuma turma cadastrada</p>
          </div>
        ) : (
          turmas.map(turma => (
            <Link
              key={turma.id}
              href={`/turmas/${turma.id}`}
              className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex flex-col gap-3 active:scale-[0.99] transition"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-bold text-gray-900">{turma.nome}</h3>
                  {turma.descricao && <p className="text-gray-400 text-xs mt-0.5">{turma.descricao}</p>}
                </div>
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${turma.ativa ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                  {turma.ativa ? 'Ativa' : 'Inativa'}
                </span>
              </div>

              {/* Horários */}
              {turma.turma_horarios?.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {turma.turma_horarios
                    .sort((a: any, b: any) => ['segunda','terca','quarta','quinta','sexta','sabado'].indexOf(a.dia_semana) - ['segunda','terca','quarta','quinta','sexta','sabado'].indexOf(b.dia_semana))
                    .map((h: any) => (
                      <span key={h.dia_semana} className="flex items-center gap-1 text-xs bg-gray-100 text-gray-600 rounded-lg px-2 py-1">
                        <Clock size={10} weight="duotone" />
                        {DIA_SEMANA_LABEL[h.dia_semana as DiaSemana].split('-')[0]} {formatHorario(h.horario)}
                      </span>
                    ))}
                </div>
              )}

              <div className="flex items-center gap-1 text-gray-500 text-xs">
                <Users size={12} weight="duotone" />
                {countMap[turma.id] ?? 0} atleta{(countMap[turma.id] ?? 0) !== 1 ? 's' : ''}
              </div>
            </Link>
          ))
        )}
      </div>

      <Link
        href="/turmas/nova"
        className="fixed bottom-24 right-4 w-14 h-14 bg-[#c0392b] rounded-full flex items-center justify-center shadow-lg active:scale-95 transition z-40"
      >
        <Plus size={26} weight="duotone" className="text-white" />
      </Link>
    </div>
  )
}
