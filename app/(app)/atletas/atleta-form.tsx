'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import {
  ArrowLeft, User, Phone, FirstAid, CalendarBlank, MapPin, IdentificationCard, Medal,
} from '@phosphor-icons/react'
import { cadastrarAtletaAction } from './novo/actions'
import { editarAtletaAction } from './[id]/editar/actions'

type Atleta = {
  id: string
  nome: string
  documento: string
  data_nascimento: string
  data_inscricao: string
  endereco: string
  telefone1: string
  telefone2?: string | null
  emergencia_nome: string
  emergencia_parentesco: string
  emergencia_telefone: string
  usa_medicacao: boolean
  tem_alergia: boolean
  faixa?: string | null
}

type Props =
  | { modo: 'cadastro' }
  | { modo: 'edicao'; atleta: Atleta }

function formatTelefone(value: string) {
  const nums = value.replace(/\D/g, '').slice(0, 11)
  if (nums.length <= 10) {
    return nums.replace(/(\d{2})(\d{4})(\d{0,4})/, '($1) $2-$3').replace(/-$/, '')
  }
  return nums.replace(/(\d{2})(\d{5})(\d{0,4})/, '($1) $2-$3').replace(/-$/, '')
}

function SimNaoToggle({ name, value, onChange }: { name: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex gap-2">
      <input type="hidden" name={name} value={String(value)} />
      {[true, false].map(opt => (
        <button
          key={String(opt)}
          type="button"
          onClick={() => onChange(opt)}
          className={`flex-1 py-2.5 rounded-xl text-sm font-semibold border transition ${
            value === opt
              ? 'bg-[#c0392b] text-white border-[#c0392b]'
              : 'bg-white text-gray-600 border-gray-200'
          }`}
        >
          {opt ? 'Sim' : 'Não'}
        </button>
      ))}
    </div>
  )
}

export function AtletaForm(props: Props) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState('')
  const atleta = props.modo === 'edicao' ? props.atleta : null

  const [tel1, setTel1] = useState(atleta?.telefone1 ?? '')
  const [tel2, setTel2] = useState(atleta?.telefone2 ?? '')
  const [telEmerg, setTelEmerg] = useState(atleta?.emergencia_telefone ?? '')
  const [medicacao, setMedicacao] = useState(atleta?.usa_medicacao ?? false)
  const [alergia, setAlergia] = useState(atleta?.tem_alergia ?? false)

  const hoje = new Date().toISOString().split('T')[0]

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    const formData = new FormData(e.currentTarget)

    startTransition(async () => {
      const action = props.modo === 'edicao'
        ? editarAtletaAction.bind(null, props.atleta.id)
        : cadastrarAtletaAction
      const result = await action(formData)
      if (result?.error) setError(result.error)
    })
  }

  return (
    <div className="flex flex-col min-h-full bg-gray-50">
      {/* Header */}
      <div className="bg-gray-900 px-4 pt-12 pb-5">
        <div className="flex items-center gap-3">
          <button onClick={() => router.back()} className="text-gray-400 active:text-white transition">
            <ArrowLeft size={22} weight="duotone" />
          </button>
          <div>
            <h1 className="text-white font-bold text-lg">
              {props.modo === 'cadastro' ? 'Cadastrar Atleta' : 'Editar Atleta'}
            </h1>
            <p className="text-gray-400 text-xs">Preencha todos os campos obrigatórios</p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4 px-4 py-5">
        {/* Seção 1 */}
        <div className="bg-white rounded-2xl p-4 flex flex-col gap-4">
          <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
            <User size={18} weight="duotone" className="text-[#c0392b]" />
            <h2 className="font-semibold text-gray-800 text-sm">Dados Pessoais</h2>
          </div>

          <Field label="Nome completo *">
            <input name="nome" required minLength={3} defaultValue={atleta?.nome}
              placeholder="Nome completo do atleta"
              className="input-base" />
          </Field>

          <Field label="Documento (RG ou CPF) *">
            <div className="relative">
              <IdentificationCard size={16} weight="duotone" className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input name="documento" required minLength={6} defaultValue={atleta?.documento}
                placeholder="000.000.000-00"
                className="input-base pl-9" />
            </div>
          </Field>

          <Field label="Data de nascimento *">
            <div className="relative">
              <CalendarBlank size={16} weight="duotone" className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input name="data_nascimento" type="date" required max={hoje}
                defaultValue={atleta?.data_nascimento}
                className="input-base pl-9" />
            </div>
          </Field>

          <Field label="Endereço *">
            <div className="relative">
              <MapPin size={16} weight="duotone" className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input name="endereco" required defaultValue={atleta?.endereco}
                placeholder="Rua, número, bairro"
                className="input-base pl-9" />
            </div>
          </Field>

          <Field label="Telefone 1 *">
            <div className="relative">
              <Phone size={16} weight="duotone" className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input name="telefone1" required value={tel1}
                onChange={e => setTel1(formatTelefone(e.target.value))}
                placeholder="(66) 99999-9999"
                className="input-base pl-9" />
            </div>
          </Field>

          <Field label="Telefone 2">
            <div className="relative">
              <Phone size={16} weight="duotone" className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input name="telefone2" value={tel2}
                onChange={e => setTel2(formatTelefone(e.target.value))}
                placeholder="(66) 99999-9999 (opcional)"
                className="input-base pl-9" />
            </div>
          </Field>
        </div>

        {/* Seção 2 */}
        <div className="bg-white rounded-2xl p-4 flex flex-col gap-4">
          <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
            <Phone size={18} weight="duotone" className="text-[#c0392b]" />
            <h2 className="font-semibold text-gray-800 text-sm">Contato de Emergência</h2>
          </div>

          <Field label="Nome do contato *">
            <input name="emergencia_nome" required defaultValue={atleta?.emergencia_nome}
              placeholder="Nome completo"
              className="input-base" />
          </Field>

          <Field label="Grau de parentesco *">
            <input name="emergencia_parentesco" required defaultValue={atleta?.emergencia_parentesco}
              placeholder="Ex: Mãe, Pai, Irmão"
              className="input-base" />
          </Field>

          <Field label="Telefone do contato *">
            <div className="relative">
              <Phone size={16} weight="duotone" className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input name="emergencia_telefone" required value={telEmerg}
                onChange={e => setTelEmerg(formatTelefone(e.target.value))}
                placeholder="(66) 99999-9999"
                className="input-base pl-9" />
            </div>
          </Field>
        </div>

        {/* Seção 3 */}
        <div className="bg-white rounded-2xl p-4 flex flex-col gap-4">
          <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
            <FirstAid size={18} weight="duotone" className="text-[#c0392b]" />
            <h2 className="font-semibold text-gray-800 text-sm">Informações de Saúde</h2>
          </div>

          <Field label="Faz uso de medicação contínua? *">
            <SimNaoToggle name="usa_medicacao" value={medicacao} onChange={setMedicacao} />
          </Field>

          <Field label="Tem alergia? *">
            <SimNaoToggle name="tem_alergia" value={alergia} onChange={setAlergia} />
          </Field>
        </div>

        {/* Seção 4 */}
        <div className="bg-white rounded-2xl p-4 flex flex-col gap-4">
          <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
            <CalendarBlank size={18} weight="duotone" className="text-[#c0392b]" />
            <h2 className="font-semibold text-gray-800 text-sm">Inscrição no Projeto</h2>
          </div>

          <Field label="Data de inscrição *">
            <div className="relative">
              <CalendarBlank size={16} weight="duotone" className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input name="data_inscricao" type="date" required max={hoje}
                defaultValue={atleta?.data_inscricao ?? hoje}
                className="input-base pl-9" />
            </div>
          </Field>

          <Field label="Faixa">
            <div className="relative">
              <Medal size={16} weight="duotone" className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input name="faixa" defaultValue={atleta?.faixa ?? ''}
                placeholder="Ex: Branca de 3 graus, Azul, Roxa..."
                className="input-base pl-9" />
            </div>
          </Field>
        </div>

        {error && (
          <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        <button
          type="submit"
          disabled={isPending}
          className="w-full bg-[#c0392b] hover:bg-[#a93226] text-white font-semibold py-3.5 rounded-2xl flex items-center justify-center gap-2 transition disabled:opacity-60 active:scale-[0.98]"
        >
          {isPending
            ? <span className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
            : props.modo === 'cadastro' ? 'Cadastrar Atleta' : 'Salvar Alterações'
          }
        </button>

        <div className="h-4" />
      </form>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{label}</label>
      {children}
    </div>
  )
}
