'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Clock, Users } from '@phosphor-icons/react'
import { criarTurmaAction, editarTurmaAction } from './actions'
import { DIAS_SEMANA, DIA_SEMANA_LABEL } from '@/lib/utils/aula'
import type { DiaSemana, TurmaHorario } from '@/lib/supabase/types'

type Props =
  | { modo: 'criar' }
  | { modo: 'editar'; turmaId: string; nome: string; descricao: string | null; horarios: TurmaHorario[] }

export function TurmaForm(props: Props) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState('')

  const horariosIniciais = props.modo === 'editar'
    ? Object.fromEntries(props.horarios.map(h => [h.dia_semana, h.horario.slice(0, 5)]))
    : {} as Record<string, string>

  const diasIniciais = props.modo === 'editar'
    ? new Set(props.horarios.map(h => h.dia_semana))
    : new Set<string>()

  const [diasAtivos, setDiasAtivos] = useState<Set<string>>(diasIniciais)
  const [horarios, setHorarios] = useState<Record<string, string>>(horariosIniciais)

  function toggleDia(dia: string) {
    setDiasAtivos(prev => {
      const next = new Set(prev)
      if (next.has(dia)) next.delete(dia)
      else next.add(dia)
      return next
    })
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    if (diasAtivos.size === 0) { setError('Selecione ao menos um dia de aula.'); return }
    const fd = new FormData(e.currentTarget)
    startTransition(async () => {
      const action = props.modo === 'editar'
        ? editarTurmaAction.bind(null, props.turmaId)
        : criarTurmaAction
      const result = await action(fd)
      if (result?.error) setError(result.error)
    })
  }

  return (
    <div className="flex flex-col min-h-full bg-gray-50">
      <div className="bg-gray-900 px-4 pt-12 pb-5">
        <div className="flex items-center gap-3">
          <button onClick={() => router.back()} className="text-gray-400 active:text-white transition">
            <ArrowLeft size={22} weight="duotone" />
          </button>
          <div>
            <h1 className="text-white font-bold text-lg">
              {props.modo === 'criar' ? 'Nova Turma' : 'Editar Turma'}
            </h1>
            <p className="text-gray-400 text-xs">Defina nome e horários</p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4 px-4 py-5">
        {/* Dados básicos */}
        <div className="bg-white rounded-2xl p-4 flex flex-col gap-4">
          <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
            <Users size={18} weight="duotone" className="text-[#c0392b]" />
            <h2 className="font-semibold text-gray-800 text-sm">Dados da Turma</h2>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Nome da turma *</label>
            <input
              name="nome"
              required
              defaultValue={props.modo === 'editar' ? props.nome : ''}
              placeholder="Ex: Turma Adulto, Turma Infantil"
              className="input-base"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Descrição</label>
            <textarea
              name="descricao"
              defaultValue={props.modo === 'editar' ? (props.descricao ?? '') : ''}
              placeholder="Opcional — ex: Alunos acima de 16 anos"
              rows={2}
              className="input-base resize-none"
            />
          </div>
        </div>

        {/* Dias e horários */}
        <div className="bg-white rounded-2xl p-4 flex flex-col gap-4">
          <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
            <Clock size={18} weight="duotone" className="text-[#c0392b]" />
            <h2 className="font-semibold text-gray-800 text-sm">Dias e Horários</h2>
          </div>

          <div className="flex flex-col gap-3">
            {DIAS_SEMANA.map(dia => {
              const ativo = diasAtivos.has(dia)
              return (
                <div key={dia} className={`rounded-xl border transition ${ativo ? 'border-[#c0392b]/30 bg-red-50' : 'border-gray-100 bg-gray-50'}`}>
                  <div className="flex items-center gap-3 p-3">
                    {/* Checkbox dia */}
                    <input
                      type="checkbox"
                      name={`dia_${dia}`}
                      id={`dia_${dia}`}
                      checked={ativo}
                      onChange={() => toggleDia(dia)}
                      className="w-4 h-4 accent-[#c0392b]"
                    />
                    <label htmlFor={`dia_${dia}`} className={`text-sm font-semibold flex-1 cursor-pointer ${ativo ? 'text-gray-900' : 'text-gray-500'}`}>
                      {DIA_SEMANA_LABEL[dia as DiaSemana]}
                    </label>

                    {/* Input horário */}
                    {ativo && (
                      <input
                        type="time"
                        name={`horario_${dia}`}
                        value={horarios[dia] ?? '18:00'}
                        onChange={e => setHorarios(prev => ({ ...prev, [dia]: e.target.value }))}
                        required={ativo}
                        className="text-sm border border-gray-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-[#c0392b]/20 focus:border-[#c0392b] bg-white"
                      />
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {error && (
          <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        <button
          type="submit"
          disabled={isPending}
          className="w-full bg-[#c0392b] text-white font-semibold py-3.5 rounded-2xl flex items-center justify-center gap-2 transition disabled:opacity-60 active:scale-[0.98]"
        >
          {isPending
            ? <span className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
            : props.modo === 'criar' ? 'Criar Turma' : 'Salvar Alterações'
          }
        </button>
        <div className="h-4" />
      </form>
    </div>
  )
}
