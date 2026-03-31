'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { ToggleLeft, ToggleRight } from '@phosphor-icons/react'

async function toggleAtivoAction(id: string, ativo: boolean) {
  const res = await fetch(`/api/atletas/${id}/toggle-ativo`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ativo: !ativo }),
  })
  return res.ok
}

export function PerfilAtletaActions({ atletaId, ativo }: { atletaId: string; ativo: boolean }) {
  const router = useRouter()
  const [showModal, setShowModal] = useState(false)
  const [isPending, startTransition] = useTransition()

  function handleConfirm() {
    startTransition(async () => {
      const ok = await toggleAtivoAction(atletaId, ativo)
      if (ok) {
        setShowModal(false)
        router.refresh()
      }
    })
  }

  return (
    <>
      <button
        onClick={() => setShowModal(true)}
        className={`w-full py-3.5 rounded-2xl font-semibold text-sm flex items-center justify-center gap-2 transition active:scale-[0.98] ${
          ativo
            ? 'bg-red-50 text-red-600 border border-red-200'
            : 'bg-green-50 text-green-700 border border-green-200'
        }`}
      >
        {ativo
          ? <><ToggleLeft size={20} weight="duotone" /> Desativar atleta</>
          : <><ToggleRight size={20} weight="duotone" /> Reativar atleta</>
        }
      </button>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center px-6">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-xl">
            <h3 className="text-gray-900 font-bold text-lg">
              {ativo ? 'Desativar atleta?' : 'Reativar atleta?'}
            </h3>
            <p className="text-gray-500 text-sm mt-2">
              {ativo
                ? 'O atleta não aparecerá mais nas listas de presença.'
                : 'O atleta voltará a aparecer nas listas de presença.'}
            </p>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowModal(false)} disabled={isPending}
                className="flex-1 py-3 rounded-xl border border-gray-200 text-gray-700 font-semibold text-sm disabled:opacity-50">
                Cancelar
              </button>
              <button onClick={handleConfirm} disabled={isPending}
                className={`flex-1 py-3 rounded-xl text-white font-semibold text-sm disabled:opacity-50 flex items-center justify-center ${ativo ? 'bg-[#c0392b]' : 'bg-green-600'}`}>
                {isPending ? <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> : 'Confirmar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
