// Mercado do briefing: Brasil (BR, preços em R$) ou Europa (EU, preços em €).
// Nunca converter valores entre moedas: cada mercado usa apenas a sua coleção de pacotes.

export type Mercado = 'br' | 'eu'

export const MERCADO_LABEL: Record<Mercado, string> = {
  br: 'Brasil',
  eu: 'Europa',
}

// Força dos pacotes para o aviso de upgrade (START < ADVANCED < ULTRA).
export const RANK_PACOTE: Record<string, number> = {
  start: 1,
  advanced: 2,
  ultra: 3,
}

// Fusos horários do Brasil (os demais fusos da América caem em "sem sugestão").
const FUSOS_BRASIL = [
  'America/Sao_Paulo',
  'America/Fortaleza',
  'America/Recife',
  'America/Bahia',
  'America/Belem',
  'America/Maceio',
  'America/Araguaina',
  'America/Santarem',
  'America/Noronha',
  'America/Manaus',
  'America/Boa_Vista',
  'America/Porto_Velho',
  'America/Rio_Branco',
  'America/Eirunepe',
  'America/Cuiaba',
  'America/Campo_Grande',
]

export function isMercado(valor: string): valor is Mercado {
  return valor === 'br' || valor === 'eu'
}

// Sugestão de mercado pelo fuso horário do navegador. Devolve null quando não há certeza.
export function detectarMercadoPorFuso(): Mercado | null {
  try {
    const fuso = Intl.DateTimeFormat().resolvedOptions().timeZone ?? ''
    if (FUSOS_BRASIL.includes(fuso)) return 'br'
    if (fuso.startsWith('Europe/')) return 'eu'
  } catch {
    /* intentionally ignored: sem sugestão */
  }
  return null
}
