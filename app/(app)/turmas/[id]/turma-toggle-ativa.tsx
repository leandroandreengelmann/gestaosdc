'use client'

import { useState, useTransition } from 'react'
import { ToggleLeft, ToggleRight } from '@phosphor-icons/react'
import { toggleTurmaAtivaAction } from '../actions'
import { useRouter } from 'next/navigation'

export function TurmaToggleAtiva({ turmaId, ativa }: { turmaId: string; ativa: boolean }) {
  const router = useRouter()
  const [showModal, setShowModal] = useState(false)
  const [isPending, startTransition] = useTransition()

  function handleConfirm() {
    startTransition(async () => {
      await toggleTurmaAtivaAction(turmaId, ativa)
      setShowModal(false)
      router.refresh()
    })
  }

  return (
    <>
      <button
        onClick={() => setShowModal(true)}
        className={`w-full py-3.5 rounded-2xl font-semibold text-sm flex items-center justify-center gap-2 transition active:scale-[0.98] ${
          ativa ? 'bg-red-50 text-red-600 border border-red-200' : 'bg-green-50 text-green-700 border border-green-200'
        }`}
      >
        {ativa
          ? <><ToggleLeft size={20} weight="duotone" /> Desativar turma</>
          : <><ToggleRight size={20} weight="duotone" /> Reativar turma</>
        }
      </button>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center px-6">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-xl">
            <h3 className="text-gray-900 font-bold text-lg">
              {ativa ? 'Desativar turma?' : 'Reativar turma?'}
            </h3>
            <p className="text-gray-500 text-sm mt-2">
              {ativa
                ? 'A turma não aparecerá no dashboard e não gerará novas aulas.'
                : 'A turma voltará a aparecer no dashboard.'}
            </p>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowModal(false)} disabled={isPending}
                className="flex-1 py-3 rounded-xl border border-gray-200 text-gray-700 font-semibold text-sm disabled:opacity-50">
                Cancelar
              </button>
              <button onClick={handleConfirm} disabled={isPending}
                className={`flex-1 py-3 rounded-xl text-white font-semibold text-sm disabled:opacity-50 flex items-center justify-center ${ativa ? 'bg-[#c0392b]' : 'bg-green-600'}`}>
                {isPending ? <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> : 'Confirmar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
