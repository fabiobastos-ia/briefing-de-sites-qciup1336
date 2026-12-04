import pb from '@/lib/pocketbase/client'
import type { BriefingData, Recomendacao } from '@/context/BriefingContext'
import type { Mercado } from '@/lib/mercado'

// Pacote lido da coleção `pacotes` (fonte única de preços, por mercado).
export interface PacoteComercial {
  id: string
  slug: string
  nome: string
  preco_exibicao: string
  resumo: string
  prazo_entrega: string
  funcionalidades: string[]
  perfil_cliente: string
  provisorio: boolean
}

export interface EnvioComercial {
  id: string
  mensagem: string
  recomendacao: Recomendacao
}

// Lista só os pacotes ativos do mercado pedido. Nunca mistura moedas.
export async function listarPacotes(mercado: Mercado): Promise<PacoteComercial[]> {
  const records = await pb.collection('pacotes').getFullList({
    filter: pb.filter('mercado = {:m} && ativo = true', { m: mercado }),
    sort: 'ordem',
  })
  return records.map((r) => ({
    id: String(r.id),
    slug: String(r.slug ?? ''),
    nome: String(r.nome ?? ''),
    preco_exibicao: String(r.preco_exibicao ?? ''),
    resumo: String(r.resumo ?? ''),
    prazo_entrega: String(r.prazo_entrega ?? ''),
    funcionalidades: Array.isArray(r.funcionalidades) ? r.funcionalidades.map(String) : [],
    perfil_cliente: String(r.perfil_cliente ?? ''),
    provisorio: Boolean(r.provisorio),
  }))
}

// Recomendação determinística do backend (sem preço e sem prazo inventados).
export async function recomendarPacote(
  mercado: Mercado,
  data: BriefingData,
): Promise<Recomendacao> {
  const res = await pb.send('/backend/v1/recomendar-pacote', {
    method: 'POST',
    body: { mercado, briefing: data },
  })
  return {
    pacote: String(res.pacote_recomendado ?? ''),
    justificativa: String(res.justificativa ?? ''),
    casoEspecial: Boolean(res.caso_especial),
  }
}

// Valida e grava o briefing no backend; devolve a mensagem do WhatsApp no idioma escolhido pelo visitante.
export async function enviarBriefingComercial(
  mercado: Mercado,
  data: BriefingData,
): Promise<EnvioComercial> {
  const res = await pb.send('/backend/v1/briefing-comercial', {
    method: 'POST',
    body: { mercado, briefing: data },
  })
  return {
    id: String(res.id ?? ''),
    mensagem: String(res.mensagem ?? ''),
    recomendacao: {
      pacote: String(res.pacote_recomendado ?? ''),
      justificativa: String(res.justificativa ?? ''),
      casoEspecial: Boolean(res.caso_especial),
    },
  }
}
