import { redirect } from 'next/navigation'
import Link from 'next/link'
import {
  ChartBar, UserCircleGear, CalendarCheck, CalendarX,
  UsersFour, CalendarDots, Student,
} from '@phosphor-icons/react/dist/ssr'
import { createClient } from '@/lib/supabase/server'
import { getDiaSemana, formatDateBR, formatDateISO, formatHorario, DIA_SEMANA_LABEL } from '@/lib/utils/aula'
import type { DiaSemana } from '@/lib/supabase/types'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('nome')
    .eq('id', user.id)
    .single()

  const { count: totalAtletas } = await supabase
    .from('atletas')
    .select('*', { count: 'exact', head: true })
    .eq('ativo', true)

  const hoje = new Date()
  const diaSemana = getDiaSemana(hoje)
  const dataHoje = formatDateISO(hoje)

  // Turmas com aula hoje
  const turmasHoje: {
    id: string; nome: string; horario: string; aulaId: string | null; fechada: boolean; presentes: number; faltas: number
  }[] = []

  if (diaSemana) {
    const { data: horarios } = await supabase
      .from('turma_horarios')
      .select('turma_id, horario, turmas(id, nome, ativa)')
      .eq('dia_semana', diaSemana)

    const turmasAtivas = (horarios ?? []).filter((h: any) => h.turmas?.ativa)

    for (const h of turmasAtivas) {
      const turma = h.turmas as any

      // Busca ou cria aula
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
      } else {
        const { data: novaAula } = await supabase
          .from('aulas')
          .insert({ data: dataHoje, dia_semana: diaSemana, turma_id: turma.id, created_by: user.id })
          .select('id, fechada')
          .single()
        if (novaAula) { aulaId = novaAula.id; fechada = novaAula.fechada }
      }

      let presentes = 0, faltas = 0
      if (aulaId) {
        const { count: p } = await supabase.from('presencas').select('*', { count: 'exact', head: true }).eq('aula_id', aulaId).eq('presente', true)
        const { count: f } = await supabase.from('presencas').select('*', { count: 'exact', head: true }).eq('aula_id', aulaId).eq('presente', false)
        presentes = p ?? 0; faltas = f ?? 0
      }

      turmasHoje.push({ id: turma.id, nome: turma.nome, horario: formatHorario(h.horario), aulaId, fechada, presentes, faltas })
    }
  }

  const nomeAdmin = profile?.nome ?? 'Admin'

  return (
    <div className="flex flex-col min-h-full">
      {/* Header */}
      <div className="bg-gray-900 px-5 pt-12 pb-6">
        <p className="text-gray-400 text-sm">Bem-vindo de volta,</p>
        <h1 className="text-white font-bold text-xl mt-0.5">{nomeAdmin}</h1>
      </div>

      {/* Card de status do dia */}
      <div className="px-4 -mt-4">
        <div className="bg-[#c0392b] rounded-2xl p-4 shadow-lg">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-red-200 text-xs font-medium uppercase tracking-wide">Hoje</p>
              <p className="text-white font-semibold text-sm mt-1 capitalize">{formatDateBR(hoje)}</p>
            </div>
            <div className={`px-3 py-1 rounded-full text-xs font-semibold ${turmasHoje.length > 0 ? 'bg-white/20 text-white' : 'bg-white/10 text-red-200'}`}>
              {turmasHoje.length > 0 ? `🥋 ${turmasHoje.length} turma${turmasHoje.length > 1 ? 's' : ''}` : 'Sem aulas'}
            </div>
          </div>
          {diaSemana && (
            <p className="text-red-200 text-xs mt-2 capitalize">{DIA_SEMANA_LABEL[diaSemana as DiaSemana]}</p>
          )}
        </div>
      </div>

      {/* Métricas */}
      <div className="px-4 mt-4 grid grid-cols-2 gap-3">
        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <UsersFour size={24} weight="duotone" className="text-[#c0392b]" />
          <p className="text-2xl font-bold text-gray-900 mt-2">{totalAtletas ?? 0}</p>
          <p className="text-gray-500 text-xs mt-0.5">Atletas ativos</p>
        </div>
        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <CalendarCheck size={24} weight="duotone" className="text-green-500" />
          <p className="text-2xl font-bold text-gray-900 mt-2">
            {turmasHoje.reduce((s, t) => s + t.presentes, 0)}
          </p>
          <p className="text-gray-500 text-xs mt-0.5">Presenças hoje</p>
        </div>
        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <CalendarX size={24} weight="duotone" className="text-red-400" />
          <p className="text-2xl font-bold text-gray-900 mt-2">
            {turmasHoje.reduce((s, t) => s + t.faltas, 0)}
          </p>
          <p className="text-gray-500 text-xs mt-0.5">Faltas hoje</p>
        </div>
        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <CalendarDots size={24} weight="duotone" className="text-blue-400" />
          <p className="text-2xl font-bold text-gray-900 mt-2">{turmasHoje.length}</p>
          <p className="text-gray-500 text-xs mt-0.5">Turmas hoje</p>
        </div>
      </div>

      {/* Turmas com aula hoje */}
      {turmasHoje.length > 0 && (
        <div className="px-4 mt-4">
          <h2 className="text-gray-700 font-semibold text-sm mb-2">Registrar Presença</h2>
          <div className="flex flex-col gap-2">
            {turmasHoje.map(t => (
              <Link
                key={t.id}
                href={`/presenca/${t.id}/${dataHoje}`}
                className={`flex items-center justify-between p-4 rounded-2xl border transition active:scale-[0.98] shadow-sm ${
                  t.fechada ? 'bg-gray-100 border-gray-200' : 'bg-[#c0392b] border-[#c0392b]'
                }`}
              >
                <div>
                  <p className={`font-bold text-sm ${t.fechada ? 'text-gray-500' : 'text-white'}`}>{t.nome}</p>
                  <p className={`text-xs mt-0.5 ${t.fechada ? 'text-gray-400' : 'text-red-200'}`}>{t.horario} · {t.fechada ? 'Encerrada' : 'Em andamento'}</p>
                </div>
                <div className={`text-right ${t.fechada ? 'text-gray-400' : 'text-white'}`}>
                  <p className="font-bold text-lg">{t.presentes}</p>
                  <p className="text-xs">presentes</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Menu rápido */}
      <div className="px-4 mt-4 grid grid-cols-2 gap-3">
        <Link href="/turmas" className="bg-white rounded-2xl p-4 flex flex-col items-start gap-2 shadow-sm active:scale-[0.98] transition">
          <Student size={24} weight="duotone" className="text-[#c0392b]" />
          <span className="text-gray-800 font-semibold text-sm">Turmas</span>
        </Link>
        <Link href="/atletas" className="bg-white rounded-2xl p-4 flex flex-col items-start gap-2 shadow-sm active:scale-[0.98] transition">
          <UsersFour size={24} weight="duotone" className="text-[#c0392b]" />
          <span className="text-gray-800 font-semibold text-sm">Atletas</span>
        </Link>
        <Link href="/relatorios" className="bg-white rounded-2xl p-4 flex flex-col items-start gap-2 shadow-sm active:scale-[0.98] transition">
          <ChartBar size={24} weight="duotone" className="text-[#c0392b]" />
          <span className="text-gray-800 font-semibold text-sm">Relatórios</span>
        </Link>
        <Link href="/admins" className="bg-white rounded-2xl p-4 flex flex-col items-start gap-2 shadow-sm active:scale-[0.98] transition">
          <UserCircleGear size={24} weight="duotone" className="text-[#c0392b]" />
          <span className="text-gray-800 font-semibold text-sm">Admins</span>
        </Link>
      </div>
      <div className="h-4" />
    </div>
  )
}
