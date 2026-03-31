'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { House, ClipboardText, Users, ChartBar, Student, SignOut } from '@phosphor-icons/react'
import { useTransition } from 'react'
import { createClient } from '@/lib/supabase/client'

const navItems = [
  { href: '/dashboard', label: 'Início', icon: House },
  { href: '/presenca', label: 'Presença', icon: ClipboardText },
  { href: '/turmas', label: 'Turmas', icon: Student },
  { href: '/atletas', label: 'Atletas', icon: Users },
  { href: '/relatorios', label: 'Relatórios', icon: ChartBar },
]

export function BottomNav() {
  const pathname = usePathname()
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
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-100 max-w-md mx-auto">
      <div className="flex items-center justify-around h-16 px-1">
        {navItems.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href || pathname.startsWith(href + '/')
          return (
            <Link
              key={href}
              href={href}
              className="flex flex-col items-center justify-center gap-0.5 flex-1 py-2 transition"
            >
              <Icon size={22} weight="duotone" className={isActive ? 'text-[#c0392b]' : 'text-gray-400'} />
              <span className={`text-[10px] font-medium ${isActive ? 'text-[#c0392b]' : 'text-gray-400'}`}>
                {label}
              </span>
            </Link>
          )
        })}

        <button
          onClick={handleLogout}
          disabled={isPending}
          className="flex flex-col items-center justify-center gap-0.5 flex-1 py-2 transition disabled:opacity-50"
        >
          {isPending
            ? <span className="w-5 h-5 border-2 border-gray-300 border-t-gray-500 rounded-full animate-spin" />
            : <SignOut size={22} weight="duotone" className="text-gray-400" />
          }
          <span className="text-[10px] font-medium text-gray-400">Sair</span>
        </button>
      </div>
    </nav>
  )
}
