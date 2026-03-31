import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import {
  ArrowLeft, PencilSimple, Phone, IdentificationCard,
  CalendarBlank, MapPin, FirstAid, CheckCircle, XCircle, Medal,
} from '@phosphor-icons/react/dist/ssr'
import { createClient } from '@/lib/supabase/server'
import { getInitials } from '@/lib/utils/initials'
import { PerfilAtletaActions } from './perfil-actions'
import { CalendarioPresenca } from './calendario-presenca'

export default async function PerfilAtletaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: atleta } = await supabase
    .from('atletas')
    .select('*')
    .eq('id', id)
    .single()

  if (!atleta) notFound()

  // Estatísticas totais
  const { count: totalAulas } = await supabase
    .from('aulas')
    .select('*', { count: 'exact', head: true })

  const { count: totalPresencas } = await supabase
    .from('presencas')
    .select('*', { count: 'exact', head: true })
    .eq('atleta_id', id)
    .eq('presente', true)

  const totalFaltas = (totalAulas ?? 0) - (totalPresencas ?? 0)
  const frequencia = totalAulas ? Math.round(((totalPresencas ?? 0) / totalAulas) * 100) : 0

  const iniciais = getInitials(atleta.nome)

  const AVATAR_COLORS = ['bg-red-400', 'bg-blue-400', 'bg-green-400', 'bg-purple-400', 'bg-amber-400', 'bg-teal-400']
  const avatarBg = AVATAR_COLORS[atleta.nome.charCodeAt(0) % AVATAR_COLORS.length]

  return (
    <div className="flex flex-col min-h-full bg-gray-50">
      {/* Header */}
      <div className="bg-gray-900 px-4 pt-12 pb-8">
        <div className="flex items-center justify-between mb-4">
          <Link href="/atletas" className="text-gray-400 active:text-white transition">
            <ArrowLeft size={22} weight="duotone" />
          </Link>
          <Link href={`/atletas/${id}/editar`} className="flex items-center gap-1.5 text-gray-300 text-sm font-medium active:text-white transition">
            <PencilSimple size={16} weight="duotone" />
            Editar
          </Link>
        </div>

        <div className="flex flex-col items-center gap-3">
          <div className={`w-16 h-16 rounded-full ${avatarBg} flex items-center justify-center`}>
            <span className="text-white font-bold text-xl">{iniciais}</span>
          </div>
          <div className="text-center">
            <h1 className="text-white font-bold text-xl">{atleta.nome}</h1>
            <p className="text-gray-400 text-sm mt-0.5">
              Desde {new Date(atleta.data_inscricao + 'T12:00:00').toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap justify-center">
            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${atleta.ativo ? 'bg-green-500/20 text-green-400' : 'bg-gray-600 text-gray-300'}`}>
              {atleta.ativo ? 'Ativo' : 'Inativo'}
            </span>
            {atleta.faixa && (
              <span className="flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-300">
                <Medal size={12} weight="duotone" />
                {atleta.faixa}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Cards de estatísticas flutuando */}
      <div className="px-4 -mt-5">
        <div className="bg-white rounded-2xl shadow-lg grid grid-cols-3 divide-x divide-gray-100">
          <div className="flex flex-col items-center py-4">
            <CheckCircle size={22} weight="duotone" className="text-green-500 mb-1" />
            <span className="text-xl font-bold text-gray-900">{totalPresencas ?? 0}</span>
            <span className="text-xs text-gray-400 mt-0.5">Presenças</span>
          </div>
          <div className="flex flex-col items-center py-4">
            <XCircle size={22} weight="duotone" className="text-red-400 mb-1" />
            <span className="text-xl font-bold text-gray-900">{Math.max(0, totalFaltas)}</span>
            <span className="text-xs text-gray-400 mt-0.5">Faltas</span>
          </div>
          <div className="flex flex-col items-center py-4">
            <CalendarBlank size={22} weight="duotone" className="text-[#c0392b] mb-1" />
            <span className="text-xl font-bold text-gray-900">{frequencia}%</span>
            <span className="text-xs text-gray-400 mt-0.5">Frequência</span>
          </div>
        </div>
      </div>

      <div className="px-4 mt-4 flex flex-col gap-4">
        {/* Dados pessoais */}
        <div className="bg-white rounded-2xl p-4 flex flex-col gap-3">
          <h3 className="font-semibold text-gray-800 text-sm border-b border-gray-100 pb-2">Dados Pessoais</h3>
          <InfoRow icon={<IdentificationCard size={16} weight="duotone" className="text-gray-400" />} label="Documento" value={atleta.documento} />
          <InfoRow icon={<CalendarBlank size={16} weight="duotone" className="text-gray-400" />} label="Nascimento"
            value={new Date(atleta.data_nascimento + 'T12:00:00').toLocaleDateString('pt-BR')} />
          <InfoRow icon={<Phone size={16} weight="duotone" className="text-gray-400" />} label="Telefone 1" value={atleta.telefone1} />
          {atleta.telefone2 && <InfoRow icon={<Phone size={16} weight="duotone" className="text-gray-400" />} label="Telefone 2" value={atleta.telefone2} />}
          <InfoRow icon={<MapPin size={16} weight="duotone" className="text-gray-400" />} label="Endereço" value={atleta.endereco} />
          {atleta.faixa && <InfoRow icon={<Medal size={16} weight="duotone" className="text-gray-400" />} label="Faixa" value={atleta.faixa} />}
          <InfoRow icon={<FirstAid size={16} weight="duotone" className="text-gray-400" />} label="Medicação"
            value={atleta.usa_medicacao ? 'Sim' : 'Não'} />
          <InfoRow icon={<FirstAid size={16} weight="duotone" className="text-gray-400" />} label="Alergia"
            value={atleta.tem_alergia ? 'Sim' : 'Não'} />
        </div>

        {/* Contato de emergência */}
        <div className="bg-white rounded-2xl p-4 flex flex-col gap-3">
          <h3 className="font-semibold text-gray-800 text-sm border-b border-gray-100 pb-2">Contato de Emergência</h3>
          <InfoRow icon={<Phone size={16} weight="duotone" className="text-gray-400" />} label="Nome" value={atleta.emergencia_nome} />
          <InfoRow icon={<Phone size={16} weight="duotone" className="text-gray-400" />} label="Parentesco" value={atleta.emergencia_parentesco} />
          <InfoRow icon={<Phone size={16} weight="duotone" className="text-gray-400" />} label="Telefone" value={atleta.emergencia_telefone} />
        </div>

        {/* Calendário de presenças */}
        <CalendarioPresenca atletaId={id} />

        {/* Ação desativar/reativar */}
        <PerfilAtletaActions atletaId={id} ativo={atleta.ativo} />

        <div className="h-4" />
      </div>
    </div>
  )
}

function InfoRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-start gap-2">
      <span className="mt-0.5 flex-shrink-0">{icon}</span>
      <div className="flex-1 min-w-0">
        <span className="text-xs text-gray-400">{label}</span>
        <p className="text-sm text-gray-800 font-medium">{value}</p>
      </div>
    </div>
  )
}
