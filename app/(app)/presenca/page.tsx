import { redirect } from 'next/navigation'
import Link from 'next/link'
import { ClipboardText, CalendarCheck, CalendarX, LockSimple } from '@phosphor-icons/react/dist/ssr'
import { createClient } from '@/lib/supabase/server'
import { getDiaSemana, formatDateBR, formatDateISO, formatHorario, DIA_SEMANA_LABEL } from '@/lib/utils/aula'
import type { DiaSemana } from '@/lib/supabase/types'

export default async function PresencaIndexPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const hoje = new Date()
  const diaSemana = getDiaSemana(hoje)
  const dataHoje = formatDateISO(hoje)

  type TurmaCard = {
    id: string
    nome: string
    horario: string
    aulaId: string | null
    fechada: boolean
    presentes: number
    total: number
  }

  const turmasHoje: TurmaCard[] = []

  if (diaSemana) {
    const { data: horarios } = await supabase
      .from('turma_horarios')
      .select('turma_id, horario, turmas(id, nome, ativa)')
      .eq('dia_semana', diaSemana)

    const turmasAtivas = (horarios ?? []).filter((h: any) => h.turmas?.ativa)

    for (const h of turmasAtivas) {
      const turma = h.turmas as any

      let aulaId: string | null = null
      let fechada = false

      const { data: aulaExistente } = await supabase
        .from('aulas')
        .select('id, fechada')
        .eq('data', dataHoje)
        .eq('turma_id', turma.id)
        .single()

      if (aulaExistente) {
        aulaId = aulaExistente.id
        fechada = aulaExistente.fechada
      }

      let presentes = 0
      let total = 0

      if (aulaId) {
        const { count: p } = await supabase
          .from('presencas').select('*', { count: 'exact', head: true })
          .eq('aula_id', aulaId).eq('presente', true)
        const { count: t } = await supabase
          .from('presencas').select('*', { count: 'exact', head: true })
          .eq('aula_id', aulaId)
        presentes = p ?? 0
        total = t ?? 0
      }

      turmasHoje.push({
        id: turma.id,
        nome: turma.nome,
        horario: formatHorario(h.horario),
        aulaId,
        fechada,
        presentes,
        total,
      })
    }
  }

  return (
    <div className="flex flex-col min-h-full">
      {/* Header */}
      <div className="bg-gray-900 px-5 pt-12 pb-5">
        <h1 className="text-white font-bold text-xl">Presença</h1>
        <p className="text-gray-400 text-sm mt-0.5 capitalize">
          {diaSemana ? DIA_SEMANA_LABEL[diaSemana as DiaSemana] : ''} · {formatDateBR(hoje)}
        </p>
      </div>

      <div className="px-4 py-4 flex flex-col gap-3">
        {turmasHoje.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 flex flex-col items-center justify-center text-center gap-3">
            <ClipboardText size={40} weight="duotone" className="text-gray-300" />
            <div>
              <p className="text-gray-600 font-semibold text-sm">Sem aulas hoje</p>
              <p className="text-gray-400 text-xs mt-1">
                Não há turmas com aula agendada para hoje
              </p>
            </div>
          </div>
        ) : (
          <>
            <p className="text-gray-500 text-xs font-semibold uppercase tracking-wide px-1">
              Turmas de hoje — {turmasHoje.length} turma{turmasHoje.length !== 1 ? 's' : ''}
            </p>
            {turmasHoje.map(t => {
              const pct = t.total > 0 ? Math.round((t.presentes / t.total) * 100) : 0
              return (
                <Link
                  key={t.id}
                  href={`/presenca/${t.id}/${dataHoje}`}
                  className={`rounded-2xl p-4 flex flex-col gap-3 transition active:scale-[0.98] shadow-sm border ${
                    t.fechada
                      ? 'bg-gray-50 border-gray-200'
                      : 'bg-white border-gray-100'
                  }`}
                >
                  {/* Top row */}
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className={`font-bold text-base ${t.fechada ? 'text-gray-500' : 'text-gray-900'}`}>
                        {t.nome}
                      </p>
                      <p className="text-gray-400 text-xs mt-0.5">{t.horario}</p>
                    </div>
                    {t.fechada ? (
                      <span className="flex items-center gap-1 text-xs font-semibold text-gray-400 bg-gray-100 px-2.5 py-1 rounded-full flex-shrink-0">
                        <LockSimple size={11} weight="duotone" />
                        Encerrada
                      </span>
                    ) : t.aulaId ? (
                      <span className="flex items-center gap-1 text-xs font-semibold text-green-600 bg-green-50 px-2.5 py-1 rounded-full flex-shrink-0">
                        <CalendarCheck size={11} weight="duotone" />
                        Em andamento
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-xs font-semibold text-amber-600 bg-amber-50 px-2.5 py-1 rounded-full flex-shrink-0">
                        <CalendarX size={11} weight="duotone" />
                        Não iniciada
                      </span>
                    )}
                  </div>

                  {/* Stats */}
                  {t.aulaId && (
                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-center justify-between text-xs text-gray-400">
                        <span>{t.presentes} presentes · {t.total - t.presentes} faltas</span>
                        <span className="font-semibold text-gray-600">{pct}%</span>
                      </div>
                      <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            pct >= 75 ? 'bg-green-500' : pct >= 50 ? 'bg-amber-400' : 'bg-red-400'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  )}
                </Link>
              )
            })}
          </>
        )}
      </div>
    </div>
  )
}
