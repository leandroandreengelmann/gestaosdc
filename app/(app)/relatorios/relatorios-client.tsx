'use client'

import { useState, useTransition } from 'react'
import { Funnel, FilePdf, ChartBar, Warning } from '@phosphor-icons/react'
import { buscarRelatorioAction } from './actions'

type Turma = { id: string; nome: string }
type ResultadoAtleta = { nome: string; presencas: number; totalAulas: number; percentual: number }

function getCorBarra(pct: number) {
  if (pct >= 75) return { barra: 'bg-green-500', texto: 'text-green-700', badge: 'bg-green-100 text-green-700' }
  if (pct >= 50) return { barra: 'bg-gray-400', texto: 'text-gray-600', badge: 'bg-gray-100 text-gray-600' }
  return { barra: 'bg-red-400', texto: 'text-red-600', badge: 'bg-red-100 text-red-600' }
}

async function gerarPDF(
  resultados: ResultadoAtleta[],
  periodoLabel: string,
  totalAulas: number,
  turmaNome: string
) {
  const { default: jsPDF } = await import('jspdf')
  const { default: autoTable } = await import('jspdf-autotable')

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })

  const vermelho: [number, number, number] = [192, 57, 43]
  const cinzaEscuro: [number, number, number] = [30, 30, 30]
  const cinzaMedio: [number, number, number] = [100, 100, 100]
  const branco: [number, number, number] = [255, 255, 255]

  // Cabeçalho
  doc.setFillColor(...vermelho)
  doc.rect(0, 0, 210, 28, 'F')

  doc.setTextColor(...branco)
  doc.setFontSize(16)
  doc.setFont('helvetica', 'bold')
  doc.text('SDC JIU-JITSU', 14, 11)

  doc.setFontSize(9)
  doc.setFont('helvetica', 'normal')
  doc.text('Rotary Club de Matupá — Sistema de Controle de Presença', 14, 18)

  doc.setFontSize(8)
  doc.text(`Gerado em: ${new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })}`, 14, 24)

  // Título do relatório
  doc.setTextColor(...cinzaEscuro)
  doc.setFontSize(13)
  doc.setFont('helvetica', 'bold')
  doc.text('Relatório de Frequência', 14, 38)

  doc.setFontSize(9)
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(...cinzaMedio)
  doc.text(`Período: ${periodoLabel}`, 14, 44)
  doc.text(`Turma: ${turmaNome}  ·  Total de aulas: ${totalAulas}`, 14, 49)

  // Linha divisória
  doc.setDrawColor(...vermelho)
  doc.setLineWidth(0.5)
  doc.line(14, 53, 196, 53)

  // Tabela
  const rows = resultados.map((r, i) => [
    String(i + 1),
    r.nome,
    String(r.presencas),
    String(r.totalAulas - r.presencas),
    `${r.percentual}%`,
  ])

  autoTable(doc, {
    startY: 57,
    head: [['#', 'Atleta', 'Presenças', 'Faltas', 'Frequência']],
    body: rows,
    headStyles: {
      fillColor: vermelho,
      textColor: branco,
      fontStyle: 'bold',
      fontSize: 9,
    },
    bodyStyles: { fontSize: 9, textColor: cinzaEscuro },
    alternateRowStyles: { fillColor: [248, 248, 248] as [number, number, number] },
    columnStyles: {
      0: { cellWidth: 10, halign: 'center' },
      1: { cellWidth: 'auto' },
      2: { cellWidth: 28, halign: 'center' },
      3: { cellWidth: 20, halign: 'center' },
      4: { cellWidth: 28, halign: 'center' },
    },
    margin: { left: 14, right: 14 },
    didParseCell(data) {
      if (data.column.index === 4 && data.section === 'body') {
        const pct = parseInt(data.cell.text[0])
        if (pct >= 75) data.cell.styles.textColor = [22, 163, 74]
        else if (pct >= 50) data.cell.styles.textColor = [156, 163, 175]
        else data.cell.styles.textColor = [220, 38, 38]
      }
    },
  })

  // Rodapé
  const pageCount = (doc as any).internal.getNumberOfPages()
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i)
    doc.setFontSize(7)
    doc.setTextColor(...cinzaMedio)
    doc.text(`Página ${i} de ${pageCount}`, 196, 290, { align: 'right' })
    doc.text('SDC Jiu-Jitsu — Sistema de Controle de Presença', 14, 290)
  }

  doc.save(`relatorio-frequencia-${new Date().toISOString().split('T')[0]}.pdf`)
}

export function RelatoriosClient({ turmas }: { turmas: Turma[] }) {
  const hoje = new Date()
  const primeiroDia = `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, '0')}-01`
  const ultimoDia = new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0).toISOString().split('T')[0]

  const [dataInicio, setDataInicio] = useState(primeiroDia)
  const [dataFim, setDataFim] = useState(ultimoDia)
  const [turmaId, setTurmaId] = useState('')
  const [resultados, setResultados] = useState<ResultadoAtleta[] | null>(null)
  const [totalAulas, setTotalAulas] = useState(0)
  const [isPending, startTransition] = useTransition()

  function handleFiltrar() {
    startTransition(async () => {
      const data = await buscarRelatorioAction(dataInicio, dataFim, turmaId || null)
      setResultados(data.atletas)
      setTotalAulas(data.totalAulas)
    })
  }

  const periodoLabel = `${new Date(dataInicio + 'T12:00:00').toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' })} – ${new Date(dataFim + 'T12:00:00').toLocaleDateString('pt-BR', { day: 'numeric', month: 'short', year: 'numeric' })}`

  return (
    <div className="flex flex-col min-h-full">
      {/* Header */}
      <div className="bg-gray-900 px-5 pt-12 pb-5">
        <h1 className="text-white font-bold text-xl">Relatórios</h1>
        <p className="text-gray-400 text-sm mt-0.5">Frequência dos atletas</p>
      </div>

      <div className="px-4 py-4 flex flex-col gap-4">
        {/* Filtros */}
        <div className="bg-white rounded-2xl p-4 flex flex-col gap-4">
          <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
            <Funnel size={18} weight="duotone" className="text-[#c0392b]" />
            <h2 className="font-semibold text-gray-800 text-sm">Filtros</h2>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">De</label>
              <input type="date" value={dataInicio} onChange={e => setDataInicio(e.target.value)}
                className="input-base text-sm" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Até</label>
              <input type="date" value={dataFim} onChange={e => setDataFim(e.target.value)}
                className="input-base text-sm" />
            </div>
          </div>

          {turmas.length > 0 && (
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Turma</label>
              <select value={turmaId} onChange={e => setTurmaId(e.target.value)} className="input-base text-sm">
                <option value="">Todas as turmas</option>
                {turmas.map(t => <option key={t.id} value={t.id}>{t.nome}</option>)}
              </select>
            </div>
          )}

          <button onClick={handleFiltrar} disabled={isPending}
            className="w-full bg-[#c0392b] text-white font-semibold py-3 rounded-xl flex items-center justify-center gap-2 transition disabled:opacity-60 active:scale-[0.98]">
            {isPending
              ? <span className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              : <><Funnel size={16} weight="duotone" /> Aplicar filtro</>
            }
          </button>
        </div>

        {/* Resultados */}
        {resultados !== null && (
          <div className="bg-white rounded-2xl p-4 flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div className="flex items-center gap-2">
                <ChartBar size={18} weight="duotone" className="text-[#c0392b]" />
                <div>
                  <h2 className="font-semibold text-gray-800 text-sm">Frequência</h2>
                  <p className="text-gray-400 text-xs">{periodoLabel} · {totalAulas} aula{totalAulas !== 1 ? 's' : ''}</p>
                </div>
              </div>
              <button
                onClick={() => {
                  const turmaNome = turmaId
                    ? (turmas.find(t => t.id === turmaId)?.nome ?? 'Turma')
                    : 'Todas as turmas'
                  gerarPDF(resultados, periodoLabel, totalAulas, turmaNome)
                }}
                className="flex items-center gap-1.5 text-xs font-semibold text-[#c0392b] bg-red-50 px-3 py-2 rounded-xl active:scale-95 transition"
              >
                <FilePdf size={16} weight="duotone" />
                Exportar PDF
              </button>
            </div>

            {resultados.length === 0 ? (
              <div className="flex flex-col items-center py-8 text-gray-400">
                <Warning size={36} weight="duotone" className="mb-2" />
                <p className="text-sm">Nenhum dado para o período</p>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {resultados.map((r, i) => {
                  const cor = getCorBarra(r.percentual)
                  return (
                    <div key={i} className="flex flex-col gap-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-800 truncate flex-1 pr-2">{r.nome}</span>
                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full flex-shrink-0 ${cor.badge}`}>
                          {r.percentual}%
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${cor.barra}`}
                            style={{ width: `${r.percentual}%` }}
                          />
                        </div>
                        <span className="text-xs text-gray-400 flex-shrink-0 w-16 text-right">
                          {r.presencas}/{r.totalAulas}
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}

            {/* Legenda */}
            {resultados.length > 0 && (
              <div className="flex gap-4 pt-2 border-t border-gray-50">
                <span className="flex items-center gap-1.5 text-xs text-gray-500">
                  <span className="w-3 h-2 rounded-full bg-green-500 inline-block" /> ≥ 75%
                </span>
                <span className="flex items-center gap-1.5 text-xs text-gray-500">
                  <span className="w-3 h-2 rounded-full bg-gray-400 inline-block" /> 50–74%
                </span>
                <span className="flex items-center gap-1.5 text-xs text-gray-500">
                  <span className="w-3 h-2 rounded-full bg-red-400 inline-block" /> &lt; 50%
                </span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
