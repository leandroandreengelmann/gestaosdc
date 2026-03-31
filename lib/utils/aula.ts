import type { DiaSemana } from '@/lib/supabase/types'

export const DIAS_SEMANA: DiaSemana[] = ['segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado']

export const DIA_SEMANA_LABEL: Record<DiaSemana, string> = {
  segunda: 'Segunda-feira',
  terca: 'Terça-feira',
  quarta: 'Quarta-feira',
  quinta: 'Quinta-feira',
  sexta: 'Sexta-feira',
  sabado: 'Sábado',
}

const DIA_JS_PARA_SEMANA: Record<number, DiaSemana> = {
  1: 'segunda',
  2: 'terca',
  3: 'quarta',
  4: 'quinta',
  5: 'sexta',
  6: 'sabado',
}

export function getDiaSemana(date: Date): DiaSemana | null {
  return DIA_JS_PARA_SEMANA[date.getDay()] ?? null
}

export function isDiaDeAula(date: Date): boolean {
  return date.getDay() !== 0 // qualquer dia menos domingo
}

export function getProximaAulaData(diasDaSemana: DiaSemana[], from: Date = new Date()): Date | null {
  if (!diasDaSemana.length) return null
  const diasNum = diasDaSemana.map(d => DIAS_SEMANA.indexOf(d) + 1) // 1=seg ... 6=sab
  const next = new Date(from)
  for (let i = 1; i <= 7; i++) {
    next.setDate(from.getDate() + i)
    if (diasNum.includes(next.getDay())) return next
  }
  return null
}

export function formatDateBR(date: Date): string {
  return date.toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export function formatDateISO(date: Date): string {
  return date.toISOString().split('T')[0]
}

export function formatHorario(horario: string): string {
  return horario.slice(0, 5) // "18:00:00" → "18:00"
}
