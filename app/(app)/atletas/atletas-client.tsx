'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import { MagnifyingGlass, User } from '@phosphor-icons/react'
import { getInitials } from '@/lib/utils/initials'

type Atleta = {
  id: string
  nome: string
  documento: string
  ativo: boolean
  data_inscricao: string
}

type Tab = 'todos' | 'ativos' | 'inativos'

const AVATAR_COLORS = [
  'bg-red-100 text-red-700',
  'bg-blue-100 text-blue-700',
  'bg-green-100 text-green-700',
  'bg-purple-100 text-purple-700',
  'bg-amber-100 text-amber-700',
  'bg-teal-100 text-teal-700',
]

function getAvatarColor(nome: string) {
  return AVATAR_COLORS[nome.charCodeAt(0) % AVATAR_COLORS.length]
}

export function AtletasClient({ atletas }: { atletas: Atleta[] }) {
  const [busca, setBusca] = useState('')
  const [tab, setTab] = useState<Tab>('ativos')

  const atletasFiltrados = useMemo(() => {
    let lista = atletas
    if (tab === 'ativos') lista = lista.filter(a => a.ativo)
    if (tab === 'inativos') lista = lista.filter(a => !a.ativo)
    if (busca) {
      const q = busca.toLowerCase()
      lista = lista.filter(a =>
        a.nome.toLowerCase().includes(q) || a.documento.toLowerCase().includes(q)
      )
    }
    return lista
  }, [atletas, tab, busca])

  const counts = {
    todos: atletas.length,
    ativos: atletas.filter(a => a.ativo).length,
    inativos: atletas.filter(a => !a.ativo).length,
  }

  return (
    <div className="flex flex-col flex-1">
      {/* Busca */}
      <div className="px-4 pt-4 pb-2 bg-white">
        <div className="relative">
          <MagnifyingGlass size={16} weight="duotone" className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Buscar por nome ou CPF..."
            value={busca}
            onChange={e => setBusca(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#c0392b]/20 focus:border-[#c0392b]"
          />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex px-4 gap-2 pb-3 bg-white border-b border-gray-100">
        {(['ativos', 'inativos', 'todos'] as Tab[]).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold capitalize transition ${
              tab === t
                ? 'bg-[#c0392b] text-white'
                : 'bg-gray-100 text-gray-500'
            }`}
          >
            {t} ({counts[t]})
          </button>
        ))}
      </div>

      {/* Lista */}
      <div className="flex-1 px-4 py-3 flex flex-col gap-2">
        {atletasFiltrados.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-gray-400">
            <User size={40} weight="duotone" className="mb-2" />
            <p className="text-sm">Nenhum atleta encontrado</p>
          </div>
        ) : (
          atletasFiltrados.map(atleta => (
            <Link
              key={atleta.id}
              href={`/atletas/${atleta.id}`}
              className="flex items-center gap-3 p-3 bg-white rounded-2xl border border-gray-100 shadow-sm active:scale-[0.99] transition"
            >
              <div className={`w-11 h-11 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0 ${getAvatarColor(atleta.nome)}`}>
                {getInitials(atleta.nome)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-gray-900 font-semibold text-sm truncate">{atleta.nome}</p>
                <p className="text-gray-400 text-xs mt-0.5">{atleta.documento}</p>
              </div>
              <span className={`text-xs font-semibold px-2.5 py-1 rounded-full flex-shrink-0 ${
                atleta.ativo ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
              }`}>
                {atleta.ativo ? 'Ativo' : 'Inativo'}
              </span>
            </Link>
          ))
        )}
      </div>
    </div>
  )
}
