import { redirect } from 'next/navigation'
import Link from 'next/link'
import { UserCircleGear, Plus, Warning } from '@phosphor-icons/react/dist/ssr'
import { createClient } from '@/lib/supabase/server'
import { getInitials } from '@/lib/utils/initials'
import { AdminActions } from './admin-actions'

export default async function AdminsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: admins } = await supabase
    .from('profiles')
    .select('id, nome, username, ativo, created_at')
    .order('nome')

  const totalAtivos = admins?.filter(a => a.ativo).length ?? 0

  return (
    <div className="flex flex-col min-h-full">
      <div className="bg-gray-900 px-5 pt-12 pb-5">
        <h1 className="text-white font-bold text-xl">Administradores</h1>
        <p className="text-gray-400 text-sm mt-0.5">Usuários do sistema</p>
      </div>

      <div className="px-4 py-4 flex flex-col gap-3">
        {/* Aviso */}
        <div className="bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3 flex items-start gap-2">
          <Warning size={16} weight="duotone" className="text-amber-500 flex-shrink-0 mt-0.5" />
          <p className="text-amber-700 text-xs leading-relaxed">
            Apenas admins cadastrados aqui podem acessar o sistema. Não há auto-cadastro.
          </p>
        </div>

        {/* Lista */}
        {(admins ?? []).map(admin => {
          const isMe = admin.id === user.id
          const iniciais = getInitials(admin.nome)
          const COLORS = ['bg-gray-700','bg-gray-800','bg-gray-600']
          const cor = COLORS[admin.nome.charCodeAt(0) % COLORS.length]

          return (
            <div key={admin.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex items-center gap-3">
              <div className={`w-11 h-11 rounded-full ${cor} flex items-center justify-center flex-shrink-0`}>
                <span className="text-white font-bold text-sm">{iniciais}</span>
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="font-semibold text-gray-900 text-sm">{admin.nome}</p>
                  {isMe && (
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700">Você</span>
                  )}
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${admin.ativo ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                    {admin.ativo ? 'Ativo' : 'Inativo'}
                  </span>
                </div>
                <p className="text-gray-400 text-xs mt-0.5">@{admin.username}</p>
              </div>

              <AdminActions
                adminId={admin.id}
                ativo={admin.ativo}
                isMe={isMe}
                totalAtivos={totalAtivos}
              />
            </div>
          )
        })}
      </div>

      <div className="px-4 pb-6">
        <Link
          href="/admins/novo"
          className="w-full bg-gray-900 text-white font-semibold py-3.5 rounded-2xl flex items-center justify-center gap-2 active:scale-[0.98] transition"
        >
          <Plus size={18} weight="duotone" />
          Adicionar Administrador
        </Link>
      </div>
    </div>
  )
}
