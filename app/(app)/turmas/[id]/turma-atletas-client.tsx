'use client'

import { useState, useTransition } from 'react'
import { Users, UserPlus, X, MagnifyingGlass } from '@phosphor-icons/react'
import { matricularAtletaAction, removerAtletaTurmaAction } from '../actions'
import { getInitials } from '@/lib/utils/initials'

type Atleta = { id: string; nome: string; ativo?: boolean }

export function TurmaAtletasClient({
  turmaId,
  matriculados,
  disponiveis,
}: {
  turmaId: string
  matriculados: Atleta[]
  disponiveis: Atleta[]
}) {
  const [showModal, setShowModal] = useState(false)
  const [busca, setBusca] = useState('')
  const [isPending, startTransition] = useTransition()
  const [lista, setLista] = useState(matriculados)
  const [disponiveisList, setDisponiveisList] = useState(disponiveis)

  const filtrados = disponiveisList.filter(a =>
    a.nome.toLowerCase().includes(busca.toLowerCase())
  )

  function handleMatricular(atleta: Atleta) {
    startTransition(async () => {
      await matricularAtletaAction(turmaId, atleta.id)
      setLista(prev => [...prev, atleta].sort((a, b) => a.nome.localeCompare(b.nome)))
      setDisponiveisList(prev => prev.filter(a => a.id !== atleta.id))
    })
  }

  function handleRemover(atletaId: string) {
    startTransition(async () => {
      await removerAtletaTurmaAction(turmaId, atletaId)
      const removido = lista.find(a => a.id === atletaId)!
      setLista(prev => prev.filter(a => a.id !== atletaId))
      setDisponiveisList(prev => [...prev, removido].sort((a, b) => a.nome.localeCompare(b.nome)))
    })
  }

  const COLORS = ['bg-red-100 text-red-700','bg-blue-100 text-blue-700','bg-green-100 text-green-700','bg-purple-100 text-purple-700','bg-amber-100 text-amber-700']

  return (
    <>
      <div className="bg-white rounded-2xl p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Users size={18} weight="duotone" className="text-[#c0392b]" />
            <h3 className="font-semibold text-gray-800 text-sm">
              Atletas ({lista.length})
            </h3>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-1.5 text-xs font-semibold text-[#c0392b] bg-red-50 px-3 py-1.5 rounded-full active:scale-95 transition"
          >
            <UserPlus size={14} weight="duotone" />
            Matricular
          </button>
        </div>

        {lista.length === 0 ? (
          <p className="text-gray-400 text-sm text-center py-4">Nenhum atleta matriculado</p>
        ) : (
          <div className="flex flex-col gap-2">
            {lista.map(atleta => (
              <div key={atleta.id} className="flex items-center gap-3 py-2 border-b border-gray-50 last:border-0">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${COLORS[atleta.nome.charCodeAt(0) % COLORS.length]}`}>
                  {getInitials(atleta.nome)}
                </div>
                <span className="flex-1 text-sm text-gray-800 font-medium truncate">{atleta.nome}</span>
                <button
                  onClick={() => handleRemover(atleta.id)}
                  disabled={isPending}
                  className="text-gray-300 hover:text-red-400 transition p-1 disabled:opacity-50"
                >
                  <X size={14} weight="duotone" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Bottom sheet matricular */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-end justify-center">
          {/* Overlay fecha ao clicar fora */}
          <div className="absolute inset-0" onClick={() => { setShowModal(false); setBusca('') }} />

          <div className="relative bg-white rounded-t-3xl w-full max-w-md h-[80vh] flex flex-col">
            {/* Handle */}
            <div className="flex justify-center pt-3 pb-1 flex-shrink-0">
              <div className="w-10 h-1 bg-gray-200 rounded-full" />
            </div>

            {/* Header */}
            <div className="px-5 pt-2 pb-3 border-b border-gray-100 flex items-center justify-between flex-shrink-0">
              <div>
                <h3 className="font-bold text-gray-900">Matricular Atleta</h3>
                <p className="text-xs text-gray-400 mt-0.5">{filtrados.length} disponível{filtrados.length !== 1 ? 'is' : ''}</p>
              </div>
              <button
                onClick={() => { setShowModal(false); setBusca('') }}
                className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 text-gray-500 active:bg-gray-200 transition"
              >
                <X size={16} weight="duotone" />
              </button>
            </div>

            {/* Busca — fixa */}
            <div className="px-4 py-3 flex-shrink-0">
              <div className="relative">
                <MagnifyingGlass size={16} weight="duotone" className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Buscar atleta por nome..."
                  value={busca}
                  onChange={e => setBusca(e.target.value)}
                  autoFocus
                  className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#c0392b]/20 focus:border-[#c0392b] bg-gray-50"
                />
              </div>
            </div>

            {/* Lista com scroll */}
            <div className="flex-1 overflow-y-auto px-4 pb-8 min-h-0">
              {filtrados.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-gray-400">
                  <Users size={36} weight="duotone" className="mb-2" />
                  <p className="text-sm font-medium">
                    {disponiveisList.length === 0 ? 'Todos os atletas já matriculados' : 'Nenhum atleta encontrado'}
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  {filtrados.map(atleta => (
                    <button
                      key={atleta.id}
                      onClick={() => handleMatricular(atleta)}
                      disabled={isPending}
                      className="flex items-center gap-3 p-3 rounded-xl border border-gray-100 bg-white active:bg-red-50 active:border-red-200 transition text-left disabled:opacity-50 w-full"
                    >
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 ${COLORS[atleta.nome.charCodeAt(0) % COLORS.length]}`}>
                        {getInitials(atleta.nome)}
                      </div>
                      <span className="flex-1 text-sm text-gray-800 font-medium">{atleta.nome}</span>
                      <UserPlus size={16} weight="duotone" className="text-gray-300 flex-shrink-0" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
