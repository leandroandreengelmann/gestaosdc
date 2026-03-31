'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, User, Envelope, LockKey } from '@phosphor-icons/react'
import { criarAdminAction } from '../actions'

export function NovoAdminForm() {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState('')

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    const formData = new FormData(e.currentTarget)
    startTransition(async () => {
      const result = await criarAdminAction(formData)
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
            <h1 className="text-white font-bold text-lg">Novo Administrador</h1>
            <p className="text-gray-400 text-xs">Preencha os dados de acesso</p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4 px-4 py-5">
        <div className="bg-white rounded-2xl p-4 flex flex-col gap-4">

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Nome completo *</label>
            <div className="relative">
              <User size={16} weight="duotone" className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input name="nome" required minLength={3} placeholder="Nome completo" className="input-base pl-9" />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Email *</label>
            <div className="relative">
              <Envelope size={16} weight="duotone" className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input name="email" type="email" required placeholder="email@exemplo.com" className="input-base pl-9" />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Senha *</label>
            <div className="relative">
              <LockKey size={16} weight="duotone" className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input name="password" type="password" required minLength={6} placeholder="Mínimo 6 caracteres" className="input-base pl-9" />
            </div>
          </div>
        </div>

        {error && (
          <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        <button type="submit" disabled={isPending}
          className="w-full bg-gray-900 text-white font-semibold py-3.5 rounded-2xl flex items-center justify-center gap-2 transition disabled:opacity-60 active:scale-[0.98]">
          {isPending
            ? <span className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
            : 'Criar Administrador'
          }
        </button>
        <div className="h-4" />
      </form>
    </div>
  )
}
