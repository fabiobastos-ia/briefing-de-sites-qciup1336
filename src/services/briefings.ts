import pb from '@/lib/pocketbase/client'
import { BriefingData } from '@/context/BriefingContext'
import { makeT, type Locale } from '@/lib/i18n'

export interface SaveBriefingResult {
  success: boolean
  id?: string
  // Nomes dos arquivos efetivamente gravados no campo "referencias".
  referenciasSalvas?: string[]
  error?: string
}

// Arquivos de referência (imagens) selecionados na etapa de imagens.
// Viajam como FormData multipart para o campo "referencias" da coleção.
export interface ReferenciasArquivos {
  arquivos: File[]
}

// URL pública de um arquivo do campo "referencias" de um briefing gravado.
export function urlReferencia(briefingId: string, arquivo: string): string {
  const base = (import.meta.env.VITE_POCKETBASE_URL || '').replace(/\/+$/, '')
  return `${base}/api/files/briefings/${briefingId}/${encodeURIComponent(arquivo)}`
}

// Traduz o rótulo "Referências visuais:" no idioma ativo do visitante.
function rotuloReferencias(idioma: BriefingData['idioma']): string {
  return makeT((idioma || 'pt-BR') as Locale)('Referências visuais:')
}

function montarCorpo(data: BriefingData): Record<string, unknown> {
  return {
    tipo: data.tipo,
    outro_tipo: data.outroTipo || '',
    ramo: data.ramo,
    negocio: data.negocio,
    objetivo: data.objetivo,
    secoes: data.secoes || [],
    estilo: data.estilo,
    paleta: data.paleta,
    conteudo: data.conteudo || [],
    extras: data.extras || [],
    produtos_faixa: data.produtosFaixa || '',
    meios_pagamento: data.meiosPagamento || [],
    categorias_cardapio: data.categoriasCardapio || [],
    delivery: data.delivery || '',
    entrega: data.entrega || [],
    prazo: data.prazo,
    investimento: data.investimento,
    nome: data.nome,
    whatsapp: data.whatsapp,
    idioma: data.idioma || 'pt-BR',
  }
}

export async function saveBriefing(
  data: BriefingData,
  referencias?: ReferenciasArquivos,
): Promise<SaveBriefingResult> {
  const corpo = montarCorpo(data)
  const arquivos = referencias?.arquivos ?? []

  // Create ÚNICO: quando há imagens, tudo vai multipart num só create (o update
  // público é recusado pela coleção — updateRule nula). Se o create COM arquivos
  // falhar por causa deles, repete sem as imagens: a submissão nunca bloqueia.
  if (arquivos.length > 0) {
    try {
      const fd = new FormData()
      for (const [chave, valor] of Object.entries(corpo)) {
        if (Array.isArray(valor)) fd.append(chave, JSON.stringify(valor))
        else fd.append(chave, String(valor))
      }
      for (const arquivo of arquivos) {
        fd.append('referencias', arquivo, arquivo.name)
      }
      const record = await pb.collection('briefings').create(fd)
      const salvas = Array.isArray(record.referencias) ? record.referencias.map(String) : []
      return { success: true, id: record.id, referenciasSalvas: salvas }
    } catch (comArquivos: unknown) {
      console.warn('Aviso: create com imagens falhou, repetindo sem elas:', comArquivos)
    }
  }

  try {
    const record = await pb.collection('briefings').create(corpo)
    return { success: true, id: record.id, referenciasSalvas: [] }
  } catch (err: unknown) {
    const errorMessage = err instanceof Error ? err.message : 'Falha ao salvar no banco de dados'
    console.warn('Aviso: erro ao persistir briefing no PocketBase:', errorMessage)
    return { success: false, error: errorMessage }
  }
}

/**
 * Acrescenta à mensagem o bloco de referências visuais (só quando há imagens):
 * uma linha de rótulo traduzida seguida de um link público por arquivo.
 * Sem imagens, devolve a mensagem exatamente como estava.
 */
export function comBlocoReferencias(
  mensagem: string,
  briefingId: string | undefined,
  arquivos: string[],
  idioma: BriefingData['idioma'],
): string {
  if (!briefingId || arquivos.length === 0) return mensagem
  const linhas = [rotuloReferencias(idioma)]
  for (const nome of arquivos) linhas.push(urlReferencia(briefingId, nome))
  return `${mensagem}\n\n${linhas.join('\n')}`
}

/**
 * Monta a mensagem formatada para o WhatsApp conforme a especificação:
 * - Texto plano com negrito (*texto*) e emojis
 * - Omite linhas condicionais não respondidas
 */
export function buildWhatsAppMessage(data: BriefingData): string {
  const lines: string[] = ['🧾 *Novo Briefing de Site*', '']

  lines.push(`*Tipo de site:* ${data.tipo}`)
  if (data.tipo === 'Outro' && data.outroTipo) {
    lines.push(`*Descrição:* ${data.outroTipo}`)
  }

  if (data.tipo === 'Loja virtual') {
    if (data.produtosFaixa) {
      lines.push(`*Quantidade de produtos:* ${data.produtosFaixa}`)
    }
    if (data.meiosPagamento && data.meiosPagamento.length > 0) {
      lines.push(`*Meios de pagamento:* ${data.meiosPagamento.join(', ')}`)
    }
  }

  if (data.tipo === 'Cardápio digital') {
    if (data.categoriasCardapio && data.categoriasCardapio.length > 0) {
      lines.push(`*Categorias do cardápio:* ${data.categoriasCardapio.join(', ')}`)
    }
    if (data.delivery) {
      let deliveryText = data.delivery
      if (data.delivery === 'Sim' && data.entrega && data.entrega.length > 0) {
        deliveryText += ` (${data.entrega.join(', ')})`
      }
      lines.push(`*Delivery:* ${deliveryText}`)
    }
  }

  lines.push(`*Ramo:* ${data.ramo}`)
  lines.push(`*Nome do negócio:* ${data.negocio}`)
  lines.push(`*Objetivo principal:* ${data.objetivo}`)
  lines.push(
    `*Seções desejadas:* ${data.secoes && data.secoes.length > 0 ? data.secoes.join(', ') : 'Não informado'}`,
  )
  lines.push(`*Estilo visual:* ${data.estilo}`)
  lines.push(`*Paleta de cores:* ${data.paleta}`)
  lines.push(
    `*Conteúdo que já possui:* ${data.conteudo && data.conteudo.length > 0 ? data.conteudo.join(', ') : 'Ainda não tem nada'}`,
  )
  lines.push(
    `*Funcionalidades extras:* ${data.extras && data.extras.length > 0 ? data.extras.join(', ') : 'Nenhuma'}`,
  )
  lines.push(`*Prazo desejado:* ${data.prazo}`)
  lines.push(`*Faixa de investimento:* ${data.investimento}`)

  return lines.join('\n')
}
