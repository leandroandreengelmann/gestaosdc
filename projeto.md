# SDC JIU-JITSU — Sistema de Controle de Presença
## Product Requirements Document

| Campo | Detalhe |
|---|---|
| Versão | 1.0.0 |
| Data | 31 de Março de 2026 |
| Stack | Next.js + Supabase |
| Plataforma | Mobile Web (PWA) |
| Status | Em desenvolvimento |

---

## Sumário

1. [Visão Geral do Produto](#1-visão-geral-do-produto)
2. [Stack Técnica](#2-stack-técnica)
3. [Arquitetura de Rotas](#3-arquitetura-de-rotas--nextjs-app-router)
4. [Especificação Detalhada das Telas](#4-especificação-detalhada-das-telas)
   - [Tela 01 — Login](#tela-01--login)
   - [Tela 02 — Dashboard](#tela-02--dashboard)
   - [Tela 03 — Registro de Presença](#tela-03--registro-de-presença)
   - [Tela 04 — Lista de Atletas](#tela-04--lista-de-atletas)
   - [Tela 05 — Cadastrar Atleta](#tela-05--cadastrar-atleta)
   - [Tela 06 — Perfil do Atleta](#tela-06--perfil-do-atleta)
   - [Tela 07 — Relatórios](#tela-07--relatórios)
   - [Tela 08 — Gestão de Administradores](#tela-08--gestão-de-administradores)
5. [Componentes Globais](#5-componentes-globais-e-comportamentos)
6. [Regras de Negócio Consolidadas](#6-regras-de-negócio-consolidadas)
7. [Fluxos Principais de Uso](#7-fluxos-principais-de-uso)
8. [Considerações Técnicas e Não-Funcionais](#8-considerações-técnicas-e-não-funcionais)
9. [Roadmap de Implementação](#9-roadmap-de-implementação)

---

## 1. Visão Geral do Produto

### 1.1 Objetivo

O Sistema de Controle de Presença SDC Jiu-Jitsu é uma aplicação web mobile-first desenvolvida para o Projeto Jiu-Jitsu SDC do Rotary Club de Matupá. O sistema centraliza o cadastro de atletas e o controle de frequência nas aulas semanais, substituindo processos manuais em papel por uma plataforma digital segura, acessível e fácil de usar no celular.

### 1.2 Problema que resolve

- Elimina listas de presença em papel que se perdem ou deterioram
- Centraliza o histórico completo de cada atleta em um único lugar
- Permite acompanhar a frequência de forma visual e em tempo real
- Garante segurança no acesso: apenas pessoas autorizadas gerenciam o sistema
- Evita registros duplicados e inconsistências nos dados dos atletas

### 1.3 Público-alvo

| Perfil | Descrição |
|---|---|
| Administrador / Gestor | Professor ou responsável pelo projeto que acessa o sistema pelo celular para registrar presenças e gerenciar atletas |
| Atleta | Praticante cadastrado no projeto. Não acessa o sistema — é gerenciado pelos admins |
| Rotary Club | Organização patrocinadora que pode receber relatórios de frequência |

### 1.4 Premissas e restrições

- O sistema é exclusivo para uso em dispositivos móveis (design mobile-first)
- Não existe auto-cadastro: atletas e admins só podem ser criados por um admin logado
- As aulas ocorrem fixamente nas segundas, quartas e sextas-feiras
- O padrão de todos os atletas em cada aula é **FALTA**; o admin marca quem **VEIO**
- Atletas inativos não aparecem na lista de presença
- O sistema não gerencia pagamentos, graduações ou competições nesta versão

---

## 2. Stack Técnica

### 2.1 Tecnologias principais

| Camada | Tecnologia / Decisão |
|---|---|
| Frontend | Next.js 14+ com App Router |
| Estilização | Design system existente do projeto (Tailwind CSS ou similar) |
| Banco de dados | Supabase (PostgreSQL gerenciado) |
| Autenticação | Supabase Auth com email/senha |
| ORM / Queries | Supabase JS Client (`@supabase/supabase-js`) |
| Deploy | Vercel (recomendado para Next.js) |
| Plataforma | PWA — Progressive Web App (mobile web instalável) |
| Tipagem | TypeScript em todo o projeto |

### 2.2 Estrutura do banco de dados — Supabase

#### Tabela: `profiles`

Usuários administradores do sistema, vinculados ao `auth.users` do Supabase.

| Campo | Tipo / Descrição |
|---|---|
| `id` | `UUID` — FK para `auth.users` |
| `nome` | `TEXT` — nome completo do admin |
| `username` | `TEXT` — nome de usuário para exibição |
| `ativo` | `BOOLEAN` — se pode acessar o sistema |
| `created_at` | `TIMESTAMPTZ` — data de criação |

#### Tabela: `atletas`

Cadastro completo dos praticantes do projeto.

| Campo | Tipo / Descrição |
|---|---|
| `id` | `UUID` — chave primária |
| `nome` | `TEXT` — nome completo |
| `documento` | `TEXT` — RG ou CPF |
| `data_nascimento` | `DATE` |
| `data_inscricao` | `DATE` — data de entrada no projeto |
| `endereco` | `TEXT` |
| `telefone1` | `TEXT` |
| `telefone2` | `TEXT` — opcional |
| `emergencia_nome` | `TEXT` — contato de emergência |
| `emergencia_parentesco` | `TEXT` |
| `emergencia_telefone` | `TEXT` |
| `usa_medicacao` | `BOOLEAN` |
| `tem_alergia` | `BOOLEAN` |
| `ativo` | `BOOLEAN` — controla exibição na lista de presença |
| `created_by` | `UUID` — FK para `profiles` (quem cadastrou) |
| `created_at` | `TIMESTAMPTZ` |

#### Tabela: `aulas`

Registro de cada aula realizada.

| Campo | Tipo / Descrição |
|---|---|
| `id` | `UUID` — chave primária |
| `data` | `DATE` — data da aula (UNIQUE — uma por dia) |
| `dia_semana` | `TEXT` — `'segunda'`, `'quarta'` ou `'sexta'` |
| `fechada` | `BOOLEAN` — se o registro foi encerrado |
| `fechada_por` | `UUID` — FK para `profiles` |
| `fechada_em` | `TIMESTAMPTZ` |
| `created_by` | `UUID` — FK para `profiles` |
| `created_at` | `TIMESTAMPTZ` |

#### Tabela: `presencas`

Registro individual de presença de cada atleta em cada aula.

| Campo | Tipo / Descrição |
|---|---|
| `id` | `UUID` — chave primária |
| `aula_id` | `UUID` — FK para `aulas` |
| `atleta_id` | `UUID` — FK para `atletas` |
| `presente` | `BOOLEAN` — `false` por padrão, `true` quando marcado |
| `marcado_por` | `UUID` — FK para `profiles` |
| `marcado_em` | `TIMESTAMPTZ` |
| `updated_at` | `TIMESTAMPTZ` |

> **Constraint:** UNIQUE em `(aula_id, atleta_id)` — um registro por atleta por aula.

### 2.3 Segurança — Row Level Security (RLS)

Todas as tabelas do Supabase terão RLS habilitado com as seguintes políticas:

- Somente usuários autenticados (`auth.uid()`) podem ler ou escrever dados
- O campo `profiles.ativo` deve ser verificado em cada operação — usuários desativados não operam
- Atletas e aulas são acessíveis por qualquer admin ativo autenticado
- Não há dados públicos — nenhuma tabela é acessível sem autenticação

---

## 3. Arquitetura de Rotas — Next.js App Router

| Rota | Tela / Finalidade |
|---|---|
| `/login` | Tela de login — pública, sem autenticação |
| `/` | Redireciona para `/dashboard` se logado, `/login` se não |
| `/dashboard` | Dashboard principal pós-login |
| `/presenca` | Lista de aulas disponíveis para registro |
| `/presenca/[data]` | Registro de presença da aula do dia específico |
| `/atletas` | Lista de todos os atletas |
| `/atletas/novo` | Formulário de cadastro de novo atleta |
| `/atletas/[id]` | Perfil completo do atleta |
| `/atletas/[id]/editar` | Edição dos dados do atleta |
| `/relatorios` | Tela de relatórios e filtros |
| `/admins` | Gestão de administradores |
| `/admins/novo` | Formulário de cadastro de novo admin |

> Todas as rotas exceto `/login` são protegidas por middleware Next.js que verifica a sessão do Supabase. Se não houver sessão válida, o usuário é redirecionado para `/login`.

---

## 4. Especificação Detalhada das Telas

---

### Tela 01 — Login

> **Rota:** `/login` — Pública, sem autenticação necessária

#### Objetivo

Autenticar o administrador no sistema. É a única tela acessível sem login. Não há link para criar conta — o sistema é fechado.

#### Componentes visuais

- Hero superior com fundo vermelho em clip-path diagonal
- Logo SDC centralizado com fundo branco
- Título "Projeto Jiu-Jitsu SDC" e subtítulo "Rotary Club de Matupá"
- Campo: **Usuário** (email ou username) — input com label acima
- Campo: **Senha** — input do tipo `password` com label acima
- Botão primário: **"Entrar"** — vermelho, largura total, border-radius generoso
- Texto informativo abaixo: "Acesso somente para usuários cadastrados"

#### Regras de negócio

- Autenticação via Supabase Auth (email + senha)
- Após login bem-sucedido: verificar se `profiles.ativo = true`
- Se `ativo = false`: mostrar erro _"Usuário desativado. Contate um administrador"_
- Se credenciais inválidas: mostrar erro _"Usuário ou senha incorretos"_
- Redirecionar para `/dashboard` após sucesso
- Se já logado, redirecionar direto para `/dashboard`

#### Estados da tela

| Estado | Comportamento |
|---|---|
| Idle | Campos vazios, botão ativo |
| Loading | Botão desabilitado com spinner, campos bloqueados |
| Erro de credencial | Toast ou mensagem inline vermelha abaixo dos campos |
| Erro de conta inativa | Mensagem específica de conta desativada |
| Sucesso | Redirect imediato para `/dashboard` |

#### Fluxo de dados

1. Usuário preenche campos e clica em "Entrar"
2. Chama `supabase.auth.signInWithPassword({ email, password })`
3. Se erro: exibe mensagem correspondente
4. Se sucesso: busca `profiles WHERE id = auth.uid()`
5. Verifica `profiles.ativo` — se `false`, faz `signOut` e exibe erro
6. Se `ativo = true`: redireciona para `/dashboard`

---

### Tela 02 — Dashboard

> **Rota:** `/dashboard` — Protegida, exige autenticação

#### Objetivo

Tela inicial pós-login. Mostra resumo do dia, estatísticas rápidas e acesso aos módulos do sistema. O admin vê imediatamente se hoje é dia de aula e quantas presenças já foram registradas.

#### Componentes visuais

- Header escuro com saudação personalizada: "Bem-vindo de volta, [Nome]"
- Avatar do admin com iniciais (ex: `CM` para Carlos Mestre) no canto superior direito
- Card de destaque vermelho: data atual + indicação se é dia de aula ou não
- Grid 2×2 de métricas: Total de atletas ativos / Presenças hoje / Faltas hoje / Próxima aula
- Grid de menu rápido: botão destaque **"Registrar Presença"** (span 2 colunas) + Atletas + Relatórios + Admins
- Barra de navegação inferior com 4 ícones: Início / Presença / Atletas / Relatórios

#### Regras de negócio

- "Dia de Aula" aparece apenas se o dia da semana for segunda, quarta ou sexta
- "Próxima aula" calcula e mostra o próximo dia de aula quando hoje não é dia de aula
- Presenças hoje: busca em `presencas WHERE aula.data = hoje AND presente = true`
- Se a aula do dia já foi fechada: botão muda para "Ver Presença (fechada)"
- Se hoje não é dia de aula: botão de presença fica desabilitado com tooltip explicativo

#### Fluxo de dados

1. Ao montar: busca `profiles WHERE id = auth.uid()` para nome do admin
2. Busca `COUNT(atletas) WHERE ativo = true`
3. Verifica se hoje é segunda / quarta / sexta
4. Se for: busca ou cria registro em `aulas` para hoje, busca presenças do dia
5. Renderiza métricas e estado do botão de presença

---

### Tela 03 — Registro de Presença

> **Rota:** `/presenca/[data]` — Protegida

#### Objetivo

Tela central do sistema. Permite ao admin marcar quais atletas compareceram à aula do dia. Por padrão todos aparecem como **FALTA** (toggle desligado). O admin desliza o toggle de cada atleta presente para **PRESENTE**. Contador em tempo real mostra o placar.

#### Componentes visuais

- Top bar com botão voltar, título "Presença" e data da aula como subtítulo
- Barra de informações: nome do dia da semana + status ("Aula em andamento" ou "Aula fechada") + contadores de Presentes e Faltas
- Campo de busca com placeholder "Buscar atleta..."
- Lista de cards de atletas — ordenados alfabeticamente
- Cada card: avatar com iniciais coloridas / nome / data de inscrição / **toggle** presente-falta
- Cards de atletas **presentes**: fundo verde claro, borda verde
- Cards de atletas **ausentes**: fundo branco, borda cinza padrão
- Toggle: cinza (falta) → verde (presente), com animação suave
- Botão fixo no rodapé: **"Fechar Aula do Dia"** — escuro, largura total

#### Regras de negócio

- Ao abrir: o sistema busca (ou cria) o registro da aula na tabela `aulas`
- Busca todos os atletas `WHERE ativo = true`, ordena por nome
- Para cada atleta, verifica se já existe registro em `presencas` para essa aula
- Se não existe: cria registro com `presente = false` (falta)
- Ao tocar o toggle: `UPDATE presencas SET presente = !presente, marcado_por = auth.uid()`
- A operação de toggle é **otimista**: atualiza a UI imediatamente, reverte se o servidor retornar erro
- Busca filtra por nome em tempo real (client-side, sem nova requisição)
- Contador de presentes/faltas atualiza em tempo real conforme toggles são ativados
- Botão "Fechar Aula": abre modal de confirmação antes de executar
- Ao confirmar: `UPDATE aulas SET fechada = true, fechada_por, fechada_em`
- Após fechamento: toggles ficam **desabilitados**, botão muda para "Aula encerrada"
- Se a aula já estiver fechada ao abrir: modo leitura, sem interação possível

#### Estados da tela

| Estado | Comportamento |
|---|---|
| Carregando | Skeleton loaders nos cards de atletas |
| Aula em andamento | Toggles interativos, botão Fechar visível |
| Aula fechada | Toggles desabilitados, badge "Aula encerrada", sem botão Fechar |
| Nenhum atleta | Estado vazio com mensagem "Nenhum atleta ativo cadastrado" |
| Erro de rede | Toast de erro + botão retry |
| Toggle loading | Ícone de loading no toggle enquanto salva |

#### Modal de confirmação — Fechar Aula

- **Título:** "Fechar aula do dia?"
- **Mensagem:** "Esta ação encerrará o registro de presença. Você ainda poderá visualizar, mas não alterar."
- **Botões:** "Cancelar" (secundário) e "Confirmar fechamento" (vermelho)

#### Fluxo de dados

1. Monta: busca/cria aula de hoje em `aulas`
2. Busca atletas ativos com JOIN em `presencas` para a aula atual
3. Renderiza lista com estado inicial de cada toggle
4. Toggle touched: chama API route `POST /api/presenca/toggle`
5. API route: `upsert` em `presencas (aula_id, atleta_id, presente)`
6. Fechar aula: `PATCH /api/aulas/[id]/fechar`

---

### Tela 04 — Lista de Atletas

> **Rota:** `/atletas` — Protegida

#### Objetivo

Visualizar todos os atletas cadastrados no sistema. Permite busca por nome ou documento, filtragem por status (ativo/inativo) e acesso ao perfil individual. O botão flutuante "+" abre o formulário de cadastro.

#### Componentes visuais

- Top bar com título "Atletas" e subtítulo com total de cadastrados
- Campo de busca: "Buscar por nome ou CPF..."
- Tabs de filtro: **Todos** / **Ativos** / **Inativos**
- Lista de cards: avatar com iniciais (fundo vermelho claro) / nome / documento / badge de status
- Badge de status: verde "Ativo" ou cinza "Inativo"
- Toque no card navega para `/atletas/[id]`
- Botão flutuante (+) vermelho no canto inferior direito — navega para `/atletas/novo`

#### Regras de negócio

- Busca em tempo real por nome **ou** documento (client-side após carregar todos)
- Tab "Ativos" filtra apenas `atletas.ativo = true`
- Tab "Inativos" filtra apenas `atletas.ativo = false`
- Tab "Todos" exibe todos sem filtro de status
- Ordenação padrão: alfabética por nome
- Total no subtítulo reflete a tab ativa (ex: "28 ativos", "34 total")

#### Fluxo de dados

1. Ao montar: busca todos os atletas ordenados por nome
2. Armazena em estado local
3. Filtros e busca operam sobre os dados em memória (client-side)
4. Toque no card: navega para `/atletas/[id]`

---

### Tela 05 — Cadastrar Atleta

> **Rota:** `/atletas/novo` — Protegida

#### Objetivo

Formulário completo de cadastro de novo atleta, baseado exatamente no formulário físico de inscrição do projeto. Dividido em seções temáticas para facilitar o preenchimento no celular.

#### Seções do formulário

**Seção 1 — Dados Pessoais**

| Campo | Tipo | Obrigatório |
|---|---|---|
| Nome completo | Texto livre | Sim |
| Documento (RG ou CPF) | Texto livre | Sim |
| Data de nascimento | Date picker | Sim |
| Endereço | Texto livre | Sim |
| Telefone 1 | Texto com máscara `(XX) XXXXX-XXXX` | Sim |
| Telefone 2 | Texto com máscara `(XX) XXXXX-XXXX` | Não |

**Seção 2 — Contato de Emergência**

| Campo | Tipo | Obrigatório |
|---|---|---|
| Nome do contato | Texto livre | Sim |
| Grau de parentesco | Texto livre (ex: Mãe, Pai) | Sim |
| Telefone do contato | Texto com máscara | Sim |

**Seção 3 — Informações de Saúde**

| Campo | Tipo | Obrigatório |
|---|---|---|
| Faz uso de medicação contínua? | Botões Sim / Não | Sim |
| Tem alergia? | Botões Sim / Não | Sim |

**Seção 4 — Inscrição no Projeto**

| Campo | Tipo | Obrigatório |
|---|---|---|
| Data de inscrição no projeto | Date picker (padrão = hoje) | Sim |

#### Validações de formulário

| Campo | Validação |
|---|---|
| Nome completo | Obrigatório, mínimo 3 caracteres |
| Documento | Obrigatório, mínimo 6 caracteres |
| Data de nascimento | Obrigatório, deve ser no passado |
| Endereço | Obrigatório |
| Telefone 1 | Obrigatório, formato `(XX) XXXXX-XXXX` ou `(XX) XXXX-XXXX` |
| Telefone 2 | Opcional; se preenchido, mesmo formato |
| Emergência — Nome | Obrigatório |
| Emergência — Parentesco | Obrigatório |
| Emergência — Telefone | Obrigatório, mesmo formato de telefone |
| Medicação | Obrigatório (Sim ou Não) |
| Alergia | Obrigatório (Sim ou Não) |
| Data de inscrição | Obrigatório, não pode ser no futuro |

#### Regras de negócio

- Todos os campos obrigatórios devem ser validados antes de submeter
- Ao submeter: `INSERT` em `atletas` com `created_by = auth.uid()`
- Status inicial: `ativo = true`
- Após salvar com sucesso: navegar para `/atletas/[id]` do atleta criado
- Exibir toast de sucesso: "Atleta cadastrado com sucesso"
- Botão "Cadastrar Atleta" fica desabilitado enquanto a requisição está em andamento

---

### Tela 06 — Perfil do Atleta

> **Rota:** `/atletas/[id]` — Protegida

#### Objetivo

Visualização completa dos dados de um atleta. Exibe dados cadastrais, estatísticas de frequência e calendário visual mensal com presenças e faltas marcadas por cor. Permite editar dados e inativar o atleta.

#### Componentes visuais

- Header escuro com avatar (iniciais), nome completo, data de inscrição e badge de status
- Botão "Editar" no canto superior direito do header
- Cards de estatísticas flutuando sobre o header: **Presenças** / **Faltas** / **% Frequência**
- Card de dados pessoais: CPF/RG, data de nascimento, telefone, medicação, alergia
- Card de contato de emergência: nome, parentesco, telefone
- Card de histórico mensal: calendário visual com dias de aula
  - Círculo **verde** = presente
  - Círculo **vermelho** = falta
- Seletor de mês com setas para navegar entre meses
- Legenda do calendário: verde = Presente, vermelho = Falta
- Botão no rodapé: "Desativar atleta" (se ativo) ou "Reativar atleta" (se inativo)

#### Regras de negócio

- Frequência calculada: `(total de presenças / total de aulas no período) * 100`
- O calendário mostra **apenas os dias que tiveram aula** (segunda, quarta, sexta)
- Dias sem aula não aparecem no calendário
- Mês padrão exibido: mês atual
- Navegação de mês: carrega dados do mês selecionado do banco
- Desativar atleta: modal de confirmação → `UPDATE atletas SET ativo = false`
- Atleta inativo: badge "Inativo" no header + não aparece na lista de presença
- Editar: navega para `/atletas/[id]/editar`

#### Fluxo de dados

1. Ao montar: busca `atletas WHERE id = [id]`
2. Busca `presencas JOIN aulas WHERE atleta_id = [id] AND aulas.data` no mês atual
3. Calcula total de presenças, faltas e percentual
4. Ao trocar mês: nova busca filtrada pelo mês selecionado
5. Desativar: modal de confirmação → `PATCH /api/atletas/[id]` com `{ ativo: false }`

---

### Tela 07 — Relatórios

> **Rota:** `/relatorios` — Protegida

#### Objetivo

Gerar relatórios de frequência por período. Permite filtrar por data inicial e final e visualizar a frequência de todos os atletas em forma de gráfico de barras horizontal. Possibilita exportar em PDF ou imprimir.

#### Componentes visuais

- Top bar com título "Relatórios" e subtítulo "Frequência dos atletas"
- Card de filtro: campo "De" (data início) + campo "Até" (data fim) + botão "Aplicar filtro"
- Período padrão: primeiro e último dia do mês atual
- Card de resultados: título do período + gráfico de barras horizontal por atleta
- Cada linha do gráfico: nome abreviado / barra proporcional / percentual
- Cores das barras:
  - 🟢 **Verde** — frequência ≥ 75%
  - 🔴 **Vermelho** — frequência < 50%
  - ⚫ **Cinza** — frequência entre 50% e 74%
- Botão "Exportar PDF" com ícone de documento
- Botão "Imprimir relatório" com ícone de impressora
- Barra de navegação inferior

#### Regras de negócio

- Filtro de data: qualquer período, sem restrição de intervalo mínimo ou máximo
- Somente atletas **ativos** aparecem no relatório
- Frequência por atleta: `presenças no período / aulas no período * 100`
- Aulas no período: `COUNT` de registros em `aulas WHERE data BETWEEN inicio AND fim`
- Se o atleta não tem nenhuma aula no período: frequência = 0%
- Ordenação: do maior para o menor percentual de frequência
- Exportar PDF: via `window.print()` com CSS de impressão ou biblioteca `jsPDF`

#### Fluxo de dados

1. Ao montar: aplica filtro com o mês atual automaticamente
2. Ao aplicar filtro: busca `aulas WHERE data BETWEEN inicio AND fim`
3. Busca `presencas WHERE aula_id IN (aulas do período)` agrupadas por `atleta_id`
4. Calcula percentual por atleta
5. Renderiza gráfico de barras

---

### Tela 08 — Gestão de Administradores

> **Rota:** `/admins` — Protegida

#### Objetivo

Permite gerenciar os usuários que têm acesso ao sistema. Qualquer admin logado pode ver a lista, adicionar novos admins e desativar admins existentes. Não existe auto-cadastro externo.

#### Componentes visuais

- Top bar com título "Administradores" e subtítulo "Usuários do sistema"
- Banner de aviso âmbar: _"Apenas admins cadastrados aqui podem acessar o sistema. Não há auto-cadastro."_
- Lista de cards de admins: avatar com iniciais escuras / nome / username / badge de status
- O admin logado tem badge **"Você"** em âmbar
- Badge de status: verde "Ativo" / cinza "Inativo"
- Menu de contexto no card: opção "Desativar" (se ativo) ou "Reativar" (se inativo)
- Botão no rodapé: **"+ Adicionar Administrador"** — fundo escuro, largura total

#### Rota `/admins/novo` — Formulário de novo admin

| Campo | Tipo | Obrigatório |
|---|---|---|
| Nome completo | Texto livre | Sim |
| Email | Email (usado como credencial) | Sim |
| Username para exibição | Texto livre | Sim |
| Senha inicial | Password, mínimo 8 caracteres | Sim |
| Confirmar senha | Password, deve coincidir | Sim |

#### Regras de negócio

- Criar admin: chama `supabase.auth.admin.createUser()` via **API route server-side**
- Após criar em `auth`: `INSERT` em `profiles` com `ativo = true`
- Email deve ser único no sistema
- Um admin **não pode desativar a si mesmo**
- Deve existir ao menos 1 admin ativo — impede desativar o último
- Desativar: `UPDATE profiles SET ativo = false` — conta mantida mas login bloqueado

#### Fluxo de dados — cadastro de novo admin

1. Preenche formulário e submete
2. Validação client-side dos campos
3. `POST /api/admins/criar` (server-side — usa `service_role key`)
4. API: `supabase.auth.admin.createUser({ email, password })`
5. API: `INSERT` em `profiles { id: user.id, nome, username, ativo: true }`
6. Retorna sucesso → lista de admins é atualizada

---

## 5. Componentes Globais e Comportamentos

### 5.1 Navegação inferior (Bottom Navigation Bar)

Presente em todas as telas principais. Telas de cadastro, perfil e edição usam top bar com botão voltar.

| Ícone / Label | Destino |
|---|---|
| Início | `/dashboard` |
| Presença | `/presenca` (aula do dia ou lista) |
| Atletas | `/atletas` |
| Relatórios | `/relatorios` |

O item ativo é destacado na cor **vermelha**. Os demais ficam em cinza.

### 5.2 Componente de Toast / Notificação

- Aparece no topo da tela, desliza de cima para baixo
- Tipos: sucesso (verde), erro (vermelho), aviso (âmbar), informação (cinza)
- Auto-dismiss após 3 segundos
- Pode ser dispensado manualmente com toque

### 5.3 Modais de confirmação

- Fundo semitransparente escuro cobrindo a tela
- Card branco centralizado com título, mensagem e dois botões
- Botão cancelar: secundário | Botão confirmar: vermelho (para ações destrutivas)
- Usados em: fechar aula, desativar atleta, desativar admin

### 5.4 Estados de carregamento

- **Skeleton loaders** em listas (cards vazios animados) em vez de spinner global
- Botões de submit mostram spinner interno e ficam desabilitados durante requisição
- Toggles de presença mostram ícone de loading individual enquanto salvam

### 5.5 Tratamento de erros

- Erros de rede: toast de erro + botão "Tentar novamente" nos componentes afetados
- Sessão expirada: redirect automático para `/login` com toast "Sessão expirada"
- 404: página simples com mensagem e botão para voltar ao dashboard

---

## 6. Regras de Negócio Consolidadas

### 6.1 Regras de aula

| Regra | Detalhe |
|---|---|
| Dias de aula | Segunda-feira, Quarta-feira e Sexta-feira apenas |
| Criação automática | O registro da aula é criado automaticamente ao abrir `/presenca/[data]` |
| Uma aula por dia | Constraint `UNIQUE` em `aulas.data` no banco de dados |
| Padrão da presença | Todos os atletas ativos começam com `presente = false` (falta) |
| Fechamento | Após fechar, nenhum toggle pode ser alterado |
| Dados históricos | Aulas fechadas permanecem visíveis em leitura para relatórios |

### 6.2 Regras de atletas

| Regra | Detalhe |
|---|---|
| Cadastro | Apenas admins logados podem cadastrar atletas |
| Inativação | Atletas são inativados (`ativo = false`), **nunca excluídos** |
| Visibilidade | Atletas inativos não aparecem na lista de presença |
| Histórico | O histórico de presença de atletas inativos é preservado |
| Edição | Qualquer admin pode editar qualquer atleta |

### 6.3 Regras de administradores

| Regra | Detalhe |
|---|---|
| Cadastro | Apenas admins logados podem cadastrar outros admins |
| Sem auto-cadastro | Não existe link ou página pública de registro |
| Inativação | Admin inativado não consegue fazer login |
| Auto-inativação | Admin não pode desativar a si mesmo |
| Último admin | Não é possível desativar o único admin ativo restante |
| Senha | Definida no cadastro, pode ser redefinida via Supabase Auth |

---

## 7. Fluxos Principais de Uso

### 7.1 Registrar presença do dia

1. Admin abre o celular e acessa o sistema
2. Já logado → vai direto ao Dashboard
3. Toca em "Registrar Presença" no Dashboard ou na aba "Presença"
4. Sistema cria (ou recupera) o registro da aula de hoje
5. Lista aparece com todos os atletas ativos em **FALTA**
6. Admin vai marcando cada atleta que chegou — toggle muda para verde
7. Ao fim da aula, admin toca em "Fechar Aula do Dia"
8. Modal de confirmação → confirma → aula fechada
9. Registro encerrado, dados disponíveis nos relatórios

### 7.2 Cadastrar novo atleta

1. Admin acessa `/atletas`
2. Toca no botão "+" flutuante
3. Preenche o formulário com os dados do formulário físico de inscrição
4. Toca em "Cadastrar Atleta"
5. Sistema valida os campos
6. Se válido: salva no banco e redireciona para o perfil do atleta criado
7. Toast: "Atleta cadastrado com sucesso"

### 7.3 Verificar frequência de um atleta

1. Admin acessa `/atletas`
2. Busca o nome ou documento do atleta
3. Toca no card do atleta
4. Vê perfil completo com estatísticas e calendário
5. Navega entre meses pelo seletor de mês

### 7.4 Gerar relatório mensal

1. Admin acessa `/relatorios`
2. O período padrão (mês atual) já está preenchido
3. Pode ajustar as datas se quiser outro período
4. Toca em "Aplicar filtro"
5. Vê o gráfico de barras com a frequência de cada atleta
6. Toca em "Exportar PDF" para baixar ou compartilhar

---

## 8. Considerações Técnicas e Não-Funcionais

### 8.1 Performance mobile

- Todas as páginas devem carregar em menos de 2 segundos em 4G
- Usar **Server Components** do Next.js para buscar dados no servidor sempre que possível
- Listas longas de atletas: implementar virtualização se ultrapassar 100 itens
- Imagens: não há imagens de usuário — apenas avatares com iniciais (CSS puro)

### 8.2 PWA — Progressive Web App

- Configurar `manifest.json` com nome, ícone e cores do app
- Service Worker básico para caching de assets estáticos
- Usuário pode instalar o app na tela inicial do celular
- Ícone do app: logo SDC

### 8.3 Segurança

- Todas as rotas protegidas por middleware Next.js que verifica sessão
- RLS habilitado em **todas** as tabelas do Supabase
- Operações sensíveis (criar admin) usam API routes **server-side** com `service_role key`
- A `service_role key` **NUNCA** é exposta no client-side
- Tokens de sessão gerenciados pelo Supabase Auth com refresh automático

### 8.4 Acessibilidade mobile

- Todos os elementos tocáveis devem ter área mínima de **44×44px**
- Contraste de texto adequado (mínimo 4.5:1 para texto normal)
- Labels semânticos em todos os inputs para leitores de tela
- Feedback tátil via CSS `:active` states nos botões

### 8.5 Variáveis de ambiente necessárias

| Variável | Descrição |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | URL do projeto Supabase (pública) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Chave anônima do Supabase (pública) |
| `SUPABASE_SERVICE_ROLE_KEY` | Chave de serviço — apenas server-side, **NUNCA exposta** |

---

## 9. Roadmap de Implementação

| Fase | Entregáveis |
|---|---|
| **Fase 1 — Base** | Configuração Next.js + Supabase, autenticação, middleware de proteção de rotas, layout mobile base, design system conectado |
| **Fase 2 — Atletas** | CRUD completo de atletas, tela de lista, perfil, formulário de cadastro e edição, inativação |
| **Fase 3 — Presença** | Tela de registro de presença, toggle com persistência, fechamento de aula, calendário no perfil |
| **Fase 4 — Dashboard** | Dashboard com métricas em tempo real, detecção de dia de aula, navegação inferior |
| **Fase 5 — Relatórios** | Tela de relatórios com filtro por período, gráfico de barras, exportação PDF |
| **Fase 6 — Admins** | Gestão de admins, cadastro server-side, inativação |
| **Fase 7 — PWA** | Manifest, service worker, ícones, instalação no celular |
| **Fase 8 — Polish** | Toasts globais, modais, estados de erro, performance, acessibilidade |

---

*SDC Jiu-Jitsu — Sistema de Presença | PRD v1.0.0 — Março 2026*