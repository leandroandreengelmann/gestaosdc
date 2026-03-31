'use client'

import { useState, useTransition, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { MagnifyingGlass, LockKey, CheckCircle, XCircle, ArrowLeft, Warning } from '@phosphor-icons/react'
import { togglePresencaAction, fecharAulaAction } from './actions'
import { getInitials } from '@/lib/utils/initials'
import { DIA_SEMANA_LABEL } from '@/lib/utils/aula'
import type { DiaSemana } from '@/lib/supabase/types'

type Atleta = { id: string; nome: string; data_inscricao: string }
type Presenca = { id: string; atleta_id: string; presente: boolean }

type Props = {
  aulaId: string; turmaId: string; turmaNome: string
  data: string; diaSemana: DiaSemana; fechada: boolean
  atletas: Atleta[]; presencas: Presenca[]
}

const COLORS = ['bg-red-100 text-red-700','bg-blue-100 text-blue-700','bg-green-100 text-green-700','bg-purple-100 text-purple-700','bg-amber-100 text-amber-700','bg-teal-100 text-teal-700']

export function PresencaClient({ aulaId, turmaId, turmaNome, data, diaSemana, fechada: initialFechada, atletas, presencas: initialPresencas }: Props) {
  const router = useRouter()
  const [busca, setBusca] = useState('')
  const [presencas, setPresencas] = useState(initialPresencas)
  const [fechada, setFechada] = useState(initialFechada)
  const [showModal, setShowModal] = useState(false)
  const [loadingAtleta, setLoadingAtleta] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const atletasFiltrados = useMemo(() =>
    atletas.filter(a => a.nome.toLowerCase().includes(busca.toLowerCase())),
    [atletas, busca]
  )

  const presentes = presencas.filter(p => p.presente).length
  const faltas = atletas.length - presentes

  function getPresenca(atletaId: string) {
    return presencas.find(p => p.atleta_id === atletaId) ?? null
  }

  function handleToggle(atleta: Atleta) {
    if (fechada) return
    const presenca = getPresenca(atleta.id)
    const presenteAtual = presenca?.presente ?? false

    setLoadingAtleta(atleta.id)
    setPresencas(prev => {
      if (presenca) return prev.map(p => p.atleta_id === atleta.id ? { ...p, presente: !p.presente } : p)
      return [...prev, { id: 'temp', atleta_id: atleta.id, presente: true }]
    })

    startTransition(async () => {
      const result = await togglePresencaAction(aulaId, atleta.id, presenca?.id ?? null, presenteAtual, turmaId, data)
      if (result?.error) {
        setPresencas(prev => {
          if (presenca) return prev.map(p => p.atleta_id === atleta.id ? { ...p, presente: presenteAtual } : p)
          return prev.filter(p => p.atleta_id !== atleta.id)
        })
      }
      setLoadingAtleta(null)
    })
  }

  function handleFecharAula() {
    startTransition(async () => {
      const result = await fecharAulaAction(aulaId, turmaId, data)
      if (!result?.error) { setFechada(true); setShowModal(false) }
    })
  }

  const dataBR = new Date(data + 'T12:00:00').toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })

  return (
    <div className="flex flex-col min-h-full">
      <div className="bg-gray-900 px-4 pt-12 pb-4">
        <div className="flex items-center gap-3">
          <button onClick={() => router.back()} className="text-gray-400 active:text-white transition">
            <ArrowLeft size={22} weight="duotone" />
          </button>
          <div>
            <h1 className="text-white font-bold text-lg">{turmaNome}</h1>
            <p className="text-gray-400 text-xs capitalize">{DIA_SEMANA_LABEL[diaSemana]} · {dataBR}</p>
          </div>
        </div>
      </div>

      <div className={`px-4 py-3 flex items-center justify-between ${fechada ? 'bg-gray-800' : 'bg-gray-900'}`}>
        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${fechada ? 'bg-gray-600 text-gray-300' : 'bg-green-500/20 text-green-400'}`}>
          {fechada ? 'Encerrada' : 'Em andamento'}
        </span>
        <div className="flex items-center gap-3 text-sm">
          <span className="flex items-center gap-1 text-green-400 font-semibold">
            <CheckCircle size={16} weight="duotone" />{presentes}
          </span>
          <span className="flex items-center gap-1 text-red-400 font-semibold">
            <XCircle size={16} weight="duotone" />{faltas}
          </span>
        </div>
      </div>

      <div className="px-4 py-3 bg-white border-b border-gray-100">
        <div className="relative">
          <MagnifyingGlass size={16} weight="duotone" className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="text" placeholder="Buscar atleta..." value={busca} onChange={e => setBusca(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#c0392b]/20 focus:border-[#c0392b]" />
        </div>
      </div>

      <div className="flex-1 px-4 py-3 flex flex-col gap-2">
        {atletasFiltrados.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-gray-400">
            <Warning size={40} weight="duotone" className="mb-2" />
            <p className="text-sm">Nenhum atleta matriculado nesta turma</p>
          </div>
        ) : (
          atletasFiltrados.map(atleta => {
            const presenca = getPresenca(atleta.id)
            const presente = presenca?.presente ?? false
            const isLoading = loadingAtleta === atleta.id
            return (
              <div key={atleta.id} onClick={() => handleToggle(atleta)}
                className={`flex items-center gap-3 p-3 rounded-2xl border transition cursor-pointer active:scale-[0.99] ${presente ? 'bg-green-50 border-green-200' : 'bg-white border-gray-100'} ${fechada ? 'cursor-default opacity-80' : ''}`}>
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0 ${COLORS[atleta.nome.charCodeAt(0) % COLORS.length]}`}>
                  {getInitials(atleta.nome)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-gray-900 font-semibold text-sm truncate">{atleta.nome}</p>
                  <p className="text-gray-400 text-xs">
                    Desde {new Date(atleta.data_inscricao + 'T12:00:00').toLocaleDateString('pt-BR', { month: 'short', year: 'numeric' })}
                  </p>
                </div>
                <div className="flex-shrink-0">
                  {isLoading ? (
                    <span className="w-5 h-5 border-2 border-gray-300 border-t-[#c0392b] rounded-full animate-spin block" />
                  ) : (
                    <div className={`w-12 h-6 rounded-full transition-colors duration-200 relative ${presente ? 'bg-green-500' : 'bg-gray-200'}`}>
                      <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200 ${presente ? 'translate-x-6' : 'translate-x-0.5'}`} />
                    </div>
                  )}
                </div>
              </div>
            )
          })
        )}
      </div>

      {!fechada && (
        <div className="px-4 pb-6 pt-2">
          <button onClick={() => setShowModal(true)}
            className="w-full bg-gray-900 text-white font-semibold py-3.5 rounded-2xl flex items-center justify-center gap-2 active:scale-[0.98] transition">
            <LockKey size={20} weight="duotone" />
            Fechar Aula do Dia
          </button>
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center px-6">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-xl">
            <h3 className="text-gray-900 font-bold text-lg">Fechar aula do dia?</h3>
            <p className="text-gray-500 text-sm mt-2">Esta ação encerrará o registro de presença. Você ainda poderá visualizar, mas não alterar.</p>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowModal(false)} disabled={isPending}
                className="flex-1 py-3 rounded-xl border border-gray-200 text-gray-700 font-semibold text-sm disabled:opacity-50">Cancelar</button>
              <button onClick={handleFecharAula} disabled={isPending}
                className="flex-1 py-3 rounded-xl bg-[#c0392b] text-white font-semibold text-sm disabled:opacity-50 flex items-center justify-center">
                {isPending ? <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> : 'Confirmar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
