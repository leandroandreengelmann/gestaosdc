export type Profile = {
  id: string
  nome: string
  username: string
  ativo: boolean
  created_at: string
}

export type Atleta = {
  id: string
  nome: string
  documento: string
  data_nascimento: string
  data_inscricao: string
  endereco: string
  telefone1: string
  telefone2: string | null
  emergencia_nome: string
  emergencia_parentesco: string
  emergencia_telefone: string
  usa_medicacao: boolean
  tem_alergia: boolean
  ativo: boolean
  created_by: string
  created_at: string
}

export type DiaSemana = 'segunda' | 'terca' | 'quarta' | 'quinta' | 'sexta' | 'sabado'

export type Turma = {
  id: string
  nome: string
  descricao: string | null
  ativa: boolean
  created_by: string
  created_at: string
}

export type TurmaHorario = {
  id: string
  turma_id: string
  dia_semana: DiaSemana
  horario: string
  created_at: string
}

export type AtletaTurma = {
  atleta_id: string
  turma_id: string
  created_at: string
}

export type Aula = {
  id: string
  data: string
  dia_semana: DiaSemana
  fechada: boolean
  fechada_por: string | null
  fechada_em: string | null
  turma_id: string | null
  created_by: string
  created_at: string
}

export type Presenca = {
  id: string
  aula_id: string
  atleta_id: string
  presente: boolean
  marcado_por: string | null
  marcado_em: string | null
  updated_at: string
}

export type TurmaComHorarios = Turma & {
  turma_horarios: TurmaHorario[]
  total_atletas?: number
}
