import pb from '@/lib/pocketbase/client'
import type { BriefingData, Recomendacao } from '@/context/BriefingContext'
import type { Mercado } from '@/lib/mercado'
import type { Locale } from '@/lib/i18n'

// Pacote lido da coleção `pacotes` (fonte única de preços, por mercado),
// com textos por idioma (pt-BR usa o campo base; en/es usam os campos _en/_es).
export interface PacoteComercial {
  id: string
  slug: string
  nome: string
  preco_exibicao: string
  resumo: string
  prazo_entrega: string
  funcionalidades: string[]
  perfil_cliente: string
  resumo_en: string
  resumo_es: string
  prazo_entrega_en: string
  prazo_entrega_es: string
  funcionalidades_en: string[]
  funcionalidades_es: string[]
  perfil_cliente_en: string
  perfil_cliente_es: string
  provisorio: boolean
}

// Texto/itens do pacote no idioma escolhido, com fallback para o campo base.
export function campoPacote(
  p: PacoteComercial,
  locale: Locale,
  campo: 'resumo' | 'prazo_entrega' | 'perfil_cliente',
): string {
  const sufixo = locale === 'en' ? '_en' : locale === 'es' ? '_es' : ''
  if (sufixo) {
    const v = String((p as unknown as Record<string, unknown>)[campo + sufixo] ?? '')
    if (v.trim()) return v
  }
  return p[campo]
}

export function funcionalidadesPacote(p: PacoteComercial, locale: Locale): string[] {
  const sufixo = locale === 'en' ? '_en' : locale === 'es' ? '_es' : ''
  if (sufixo) {
    const v = (p as unknown as Record<string, unknown>)[`funcionalidades${sufixo}`]
    if (Array.isArray(v) && v.length > 0) return v.map(String)
  }
  return p.funcionalidades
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
    resumo_en: String(r.resumo_en ?? ''),
    resumo_es: String(r.resumo_es ?? ''),
    prazo_entrega_en: String(r.prazo_entrega_en ?? ''),
    prazo_entrega_es: String(r.prazo_entrega_es ?? ''),
    funcionalidades_en: Array.isArray(r.funcionalidades_en) ? r.funcionalidades_en.map(String) : [],
    funcionalidades_es: Array.isArray(r.funcionalidades_es) ? r.funcionalidades_es.map(String) : [],
    perfil_cliente_en: String(r.perfil_cliente_en ?? ''),
    perfil_cliente_es: String(r.perfil_cliente_es ?? ''),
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
