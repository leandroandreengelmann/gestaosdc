'use client'

import { useTransition } from 'react'
import { SignOut } from '@phosphor-icons/react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

export function LogoutButton({ iniciais }: { iniciais: string }) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  function handleLogout() {
    startTransition(async () => {
      const supabase = createClient()
      await supabase.auth.signOut()
      router.push('/login')
    })
  }

  return (
    <button
      onClick={handleLogout}
      disabled={isPending}
      className="relative group"
      title="Sair"
    >
      <div className="w-11 h-11 rounded-full bg-[#c0392b] flex items-center justify-center transition group-active:bg-[#a93226]">
        {isPending
          ? <span className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
          : <span className="text-white font-bold text-sm">{iniciais}</span>
        }
      </div>
      <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-gray-700 rounded-full flex items-center justify-center border-2 border-gray-900">
        <SignOut size={10} weight="duotone" className="text-white" />
      </div>
    </button>
  )
}
