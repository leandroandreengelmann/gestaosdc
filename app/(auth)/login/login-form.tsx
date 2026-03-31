'use client'

import { useActionState } from 'react'
import { Envelope, LockKey, SignIn } from '@phosphor-icons/react'
import { loginAction } from './actions'

type State = { error: string }
const initialState: State = { error: '' }

export function LoginForm() {
  const [state, formAction, isPending] = useActionState<State, FormData>(
    async (_prev, formData) => {
      const result = await loginAction(formData)
      return result ?? initialState
    },
    initialState
  )

  return (
    <form action={formAction} className="flex flex-col gap-4">
      {/* Email */}
      <div className="flex flex-col gap-1.5">
        <label htmlFor="email" className="text-sm font-medium text-gray-700">
          Usuário (email)
        </label>
        <div className="relative">
          <Envelope
            size={18}
            weight="duotone"
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            disabled={isPending}
            placeholder="seu@email.com"
            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#c0392b]/30 focus:border-[#c0392b] disabled:opacity-50 disabled:cursor-not-allowed transition"
          />
        </div>
      </div>

      {/* Senha */}
      <div className="flex flex-col gap-1.5">
        <label htmlFor="password" className="text-sm font-medium text-gray-700">
          Senha
        </label>
        <div className="relative">
          <LockKey
            size={18}
            weight="duotone"
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            disabled={isPending}
            placeholder="••••••••"
            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#c0392b]/30 focus:border-[#c0392b] disabled:opacity-50 disabled:cursor-not-allowed transition"
          />
        </div>
      </div>

      {/* Erro */}
      {state?.error && (
        <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3">
          <p className="text-sm text-red-600">{state.error}</p>
        </div>
      )}

      {/* Botão */}
      <button
        type="submit"
        disabled={isPending}
        className="mt-2 w-full flex items-center justify-center gap-2 bg-[#c0392b] hover:bg-[#a93226] text-white font-semibold py-3 rounded-2xl transition disabled:opacity-60 disabled:cursor-not-allowed active:scale-[0.98]"
      >
        {isPending ? (
          <span className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
        ) : (
          <>
            <SignIn size={20} weight="duotone" />
            Entrar
          </>
        )}
      </button>
    </form>
  )
}
