import pb from '@/lib/pocketbase/client'
import { BriefingData } from '@/context/BriefingContext'

export interface SaveBriefingResult {
  success: boolean
  id?: string
  error?: string
}

// Arquivos de referência (imagens) selecionados na etapa de imagens.
// Viajam como FormData multipart para o campo "referencias" da coleção.
export interface ReferenciasArquivos {
  arquivos: File[]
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
  try {
    const corpo = montarCorpo(data)

    // Quando há imagens de referência, tenta enviar como multipart (campo file múltiplo).
    // Se o upload falhar, grava o briefing do mesmo jeito, sem as imagens.
    let record
    if (referencias && referencias.arquivos.length > 0) {
      try {
        const fd = new FormData()
        for (const [chave, valor] of Object.entries(corpo)) {
          if (Array.isArray(valor)) fd.append(chave, JSON.stringify(valor))
          else fd.append(chave, String(valor))
        }
        for (const arquivo of referencias.arquivos) {
          fd.append('referencias', arquivo, arquivo.name)
        }
        record = await pb.collection('briefings').create(fd)
      } catch (uploadErr) {
        console.warn('Aviso: upload das referências falhou, gravando sem imagens:', uploadErr)
        record = await pb.collection('briefings').create(corpo)
      }
    } else {
      record = await pb.collection('briefings').create(corpo)
    }

    return { success: true, id: record.id }
  } catch (err: unknown) {
    const errorMessage = err instanceof Error ? err.message : 'Falha ao salvar no banco de dados'
    console.warn('Aviso: erro ao persistir briefing no PocketBase:', errorMessage)
    return { success: false, error: errorMessage }
  }
}

// Anexa as imagens ao briefing já gravado. Nunca lança erro: falha não bloqueia o envio.
export async function anexarReferencias(id: string, arquivos: File[]): Promise<boolean> {
  if (!id || arquivos.length === 0) return false
  try {
    const fd = new FormData()
    for (const arquivo of arquivos) {
      fd.append('referencias', arquivo, arquivo.name)
    }
    await pb.collection('briefings').update(id, fd)
    return true
  } catch (err: unknown) {
    console.warn('Aviso: não foi possível anexar as referências visuais:', err)
    return false
  }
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
  lines.push('')
  lines.push('👤 *Cliente*')
  lines.push(`*Nome:* ${data.nome}`)
  lines.push(`*WhatsApp:* ${data.whatsapp}`)

  return lines.join('\n')
}
