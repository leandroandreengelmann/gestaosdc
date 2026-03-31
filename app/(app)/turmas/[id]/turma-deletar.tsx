'use client'

import { useState, useTransition } from 'react'
import { Trash, Warning, X } from '@phosphor-icons/react'
import { deletarTurmaAction } from '../actions'

export function TurmaDeletar({ turmaId, turmaNome }: { turmaId: string; turmaNome: string }) {
  const [showModal, setShowModal] = useState(false)
  const [isPending, startTransition] = useTransition()

  function handleDeletar() {
    startTransition(async () => {
      await deletarTurmaAction(turmaId)
    })
  }

  return (
    <>
      <button
        onClick={() => setShowModal(true)}
        className="w-full py-3.5 rounded-2xl font-semibold text-sm flex items-center justify-center gap-2 transition active:scale-[0.98] bg-red-600 text-white"
      >
        <Trash size={18} weight="duotone" />
        Excluir turma
      </button>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-5">
          {/* Overlay */}
          <div className="absolute inset-0 bg-black/70" onClick={() => !isPending && setShowModal(false)} />

          <div className="relative w-full max-w-sm bg-white rounded-3xl shadow-2xl overflow-hidden">
            {/* Faixa vermelha de perigo */}
            <div className="bg-red-600 px-5 py-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
                <Warning size={22} weight="duotone" className="text-white" />
              </div>
              <div>
                <p className="text-white font-bold text-base">AÇÃO IRREVERSÍVEL</p>
                <p className="text-red-200 text-xs mt-0.5">Perigo — leia com atenção</p>
              </div>
              <button
                onClick={() => setShowModal(false)}
                disabled={isPending}
                className="ml-auto text-white/60 hover:text-white transition"
              >
                <X size={20} weight="duotone" />
              </button>
            </div>

            {/* Corpo */}
            <div className="px-5 py-5 flex flex-col gap-4">
              <div className="bg-red-50 border border-red-200 rounded-2xl px-4 py-3">
                <p className="text-red-700 text-sm font-semibold">
                  Você está prestes a excluir permanentemente:
                </p>
                <p className="text-red-900 font-bold text-base mt-1">"{turmaNome}"</p>
              </div>

              <p className="text-gray-600 text-sm leading-relaxed">
                Esta ação irá apagar <span className="font-semibold text-gray-900">todos os dados</span> vinculados a esta turma, incluindo:
              </p>

              <ul className="flex flex-col gap-1.5">
                {['Histórico de aulas', 'Registros de presença', 'Matrículas dos atletas', 'Horários cadastrados'].map(item => (
                  <li key={item} className="flex items-center gap-2 text-sm text-gray-600">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500 flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>

              <p className="text-xs text-gray-400 text-center">
                Esta ação <span className="font-bold text-red-600">não pode ser desfeita</span>.
              </p>

              <div className="flex gap-3 pt-1">
                <button
                  onClick={() => setShowModal(false)}
                  disabled={isPending}
                  className="flex-1 py-3 rounded-xl border-2 border-gray-200 text-gray-700 font-semibold text-sm disabled:opacity-50 active:scale-[0.98] transition"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleDeletar}
                  disabled={isPending}
                  className="flex-1 py-3 rounded-xl bg-red-600 text-white font-bold text-sm disabled:opacity-50 flex items-center justify-center gap-1.5 active:scale-[0.98] transition"
                >
                  {isPending
                    ? <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                    : <><Trash size={15} weight="duotone" /> Excluir</>
                  }
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
