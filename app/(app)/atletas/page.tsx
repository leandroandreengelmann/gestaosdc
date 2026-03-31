import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Plus } from '@phosphor-icons/react/dist/ssr'
import { createClient } from '@/lib/supabase/server'
import { AtletasClient } from './atletas-client'

export default async function AtletasPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: atletas } = await supabase
    .from('atletas')
    .select('id, nome, documento, ativo, data_inscricao')
    .order('nome')

  return (
    <div className="flex flex-col min-h-full">
      {/* Header */}
      <div className="bg-gray-900 px-5 pt-12 pb-5">
        <h1 className="text-white font-bold text-xl">Atletas</h1>
        <p className="text-gray-400 text-sm mt-0.5">
          {atletas?.filter(a => a.ativo).length ?? 0} ativos · {atletas?.length ?? 0} total
        </p>
      </div>

      <AtletasClient atletas={atletas ?? []} />

      {/* FAB */}
      <Link
        href="/atletas/novo"
        className="fixed bottom-24 right-4 w-14 h-14 bg-[#c0392b] rounded-full flex items-center justify-center shadow-lg active:scale-95 transition z-40"
      >
        <Plus size={26} weight="duotone" className="text-white" />
      </Link>
    </div>
  )
}
