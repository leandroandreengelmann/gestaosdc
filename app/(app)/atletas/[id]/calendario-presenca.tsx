'use client'

import { useState, useEffect } from 'react'
import { CaretLeft, CaretRight } from '@phosphor-icons/react'
import { createClient } from '@/lib/supabase/client'
import { isDiaDeAula } from '@/lib/utils/aula'

type DiaAula = {
  data: string
  presente: boolean | null
}

export function CalendarioPresenca({ atletaId }: { atletaId: string }) {
  const hoje = new Date()
  const [mes, setMes] = useState(hoje.getMonth())
  const [ano, setAno] = useState(hoje.getFullYear())
  const [dias, setDias] = useState<DiaAula[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchDados() {
      setLoading(true)
      const supabase = createClient()
      const inicio = `${ano}-${String(mes + 1).padStart(2, '0')}-01`
      const fim = new Date(ano, mes + 1, 0).toISOString().split('T')[0]

      const { data: aulas } = await supabase
        .from('aulas')
        .select('id, data')
        .gte('data', inicio)
        .lte('data', fim)
        .order('data')

      if (!aulas?.length) { setDias([]); setLoading(false); return }

      const { data: presencas } = await supabase
        .from('presencas')
        .select('aula_id, presente')
        .eq('atleta_id', atletaId)
        .in('aula_id', aulas.map(a => a.id))

      const presencaMap = new Map(presencas?.map(p => [p.aula_id, p.presente]) ?? [])

      setDias(aulas.map(a => ({
        data: a.data,
        presente: presencaMap.has(a.id) ? presencaMap.get(a.id)! : null,
      })))
      setLoading(false)
    }
    fetchDados()
  }, [mes, ano, atletaId])

  function navMes(dir: -1 | 1) {
    const d = new Date(ano, mes + dir)
    setMes(d.getMonth())
    setAno(d.getFullYear())
  }

  const nomeMes = new Date(ano, mes).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })

  return (
    <div className="bg-white rounded-2xl p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-gray-800 text-sm">Histórico de Presenças</h3>
        <div className="flex items-center gap-2">
          <button onClick={() => navMes(-1)} className="p-1 text-gray-400 active:text-gray-700">
            <CaretLeft size={16} weight="duotone" />
          </button>
          <span className="text-xs font-semibold text-gray-600 capitalize w-28 text-center">{nomeMes}</span>
          <button onClick={() => navMes(1)} className="p-1 text-gray-400 active:text-gray-700">
            <CaretRight size={16} weight="duotone" />
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex gap-2 flex-wrap">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="w-9 h-9 rounded-full bg-gray-100 animate-pulse" />
          ))}
        </div>
      ) : dias.length === 0 ? (
        <p className="text-gray-400 text-sm text-center py-4">Sem aulas neste mês</p>
      ) : (
        <div className="flex flex-col gap-2">
          <div className="flex gap-2 flex-wrap">
            {dias.map(dia => {
              const d = new Date(dia.data + 'T12:00:00')
              const dayNum = d.getDate()
              const presente = dia.presente

              return (
                <div
                  key={dia.data}
                  title={dia.data}
                  className={`w-9 h-9 rounded-full flex flex-col items-center justify-center text-xs font-bold ${
                    presente === true
                      ? 'bg-green-500 text-white'
                      : presente === false
                      ? 'bg-red-400 text-white'
                      : 'bg-gray-100 text-gray-500'
                  }`}
                >
                  {dayNum}
                </div>
              )
            })}
          </div>
          <div className="flex gap-3 mt-1">
            <span className="flex items-center gap-1 text-xs text-gray-500">
              <span className="w-3 h-3 rounded-full bg-green-500 inline-block" /> Presente
            </span>
            <span className="flex items-center gap-1 text-xs text-gray-500">
              <span className="w-3 h-3 rounded-full bg-red-400 inline-block" /> Falta
            </span>
          </div>
        </div>
      )}
    </div>
  )
}
