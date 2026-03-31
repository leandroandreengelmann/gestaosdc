'use client'

import { useState, useTransition } from 'react'
import { DotsThreeVertical, ToggleLeft, ToggleRight } from '@phosphor-icons/react'
import { useRouter } from 'next/navigation'
import { toggleAdminAtivoAction } from './actions'

export function AdminActions({
  adminId, ativo, isMe, totalAtivos,
}: {
  adminId: string; ativo: boolean; isMe: boolean; totalAtivos: number
}) {
  const router = useRouter()
  const [showMenu, setShowMenu] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [isPending, startTransition] = useTransition()

  const podeDesativar = !isMe && !(ativo && totalAtivos <= 1)

  function handleToggle() {
    setShowMenu(false)
    if (!podeDesativar && ativo) return
    setShowModal(true)
  }

  function handleConfirm() {
    startTransition(async () => {
      await toggleAdminAtivoAction(adminId, ativo)
      setShowModal(false)
      router.refresh()
    })
  }

  if (isMe) return null

  return (
    <>
      <div className="relative">
        <button onClick={() => setShowMenu(v => !v)} className="p-2 text-gray-400 active:text-gray-700 transition">
          <DotsThreeVertical size={20} weight="duotone" />
        </button>

        {showMenu && (
          <>
            <div className="fixed inset-0 z-30" onClick={() => setShowMenu(false)} />
            <div className="absolute right-0 top-8 z-40 bg-white rounded-xl shadow-lg border border-gray-100 py-1 min-w-[160px]">
              <button
                onClick={handleToggle}
                disabled={!podeDesativar && ativo}
                className={`w-full flex items-center gap-2 px-4 py-2.5 text-sm transition ${
                  !podeDesativar && ativo
                    ? 'text-gray-300 cursor-not-allowed'
                    : ativo ? 'text-red-500 hover:bg-red-50' : 'text-green-600 hover:bg-green-50'
                }`}
              >
                {ativo
                  ? <><ToggleLeft size={16} weight="duotone" /> Desativar</>
                  : <><ToggleRight size={16} weight="duotone" /> Reativar</>
                }
              </button>
              {!podeDesativar && ativo && (
                <p className="text-xs text-gray-400 px-4 pb-2">Último admin ativo</p>
              )}
            </div>
          </>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center px-6">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-xl">
            <h3 className="text-gray-900 font-bold text-lg">
              {ativo ? 'Desativar administrador?' : 'Reativar administrador?'}
            </h3>
            <p className="text-gray-500 text-sm mt-2">
              {ativo
                ? 'O usuário perderá o acesso ao sistema imediatamente.'
                : 'O usuário voltará a ter acesso ao sistema.'}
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
