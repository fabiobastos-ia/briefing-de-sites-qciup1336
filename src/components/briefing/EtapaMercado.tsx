import { useEffect, useMemo } from 'react'
import { Check } from 'lucide-react'
import { useBriefing } from '@/context/BriefingContext'
import { detectarMercadoPorFuso, type Mercado } from '@/lib/mercado'
import { isLocale, makeT } from '@/lib/i18n'

const OPCOES: { value: Mercado; titulo: string; desc: string }[] = [
  { value: 'br', titulo: 'Brasil', desc: 'Valores em reais (R$) para negócios no Brasil.' },
  { value: 'eu', titulo: 'Europa', desc: 'Valores em euros (€) para negócios na Europa.' },
]

const MERCADO_LABEL_BASE: Record<Mercado, string> = {
  br: 'Brasil',
  eu: 'Europa',
}

// Etapa de mercado: sugere pelo fuso horário, o cliente confirma com "Continuar".
export default function EtapaMercado() {
  const { data, updateData } = useBriefing()
  // Estreitamento seguro do idioma (BriefingData.idioma é string livre).
  const locale = isLocale(data.idioma) ? data.idioma : 'pt-BR'
  const t = makeT(locale)
  const sugerido = useMemo(() => detectarMercadoPorFuso(), [])

  // Pré-seleciona a sugestão, sem avançar: a confirmação é do cliente.
  useEffect(() => {
    if (!data.mercado && sugerido) {
      updateData({ mercado: sugerido })
    }
  }, [data.mercado, sugerido, updateData])

  const escolher = (valor: Mercado) => {
    if (valor === data.mercado) return
    // Trocar de mercado descarta pacote e investimento de outra moeda.
    updateData({ mercado: valor, pacoteEscolhido: '', investimento: '', investimentoLivre: '' })
  }

  return (
    <div className="space-y-4">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-primary">
          {t('Mercado')}
        </span>
        <h1 className="text-lg sm:text-2xl lg:text-3xl font-extrabold text-[#F2F4FA] tracking-tight leading-tight mt-1">
          {t('Em qual mercado o seu negócio está?')}
        </h1>
        <p className="text-xs sm:text-base text-muted-foreground mt-1.5">
          {sugerido
            ? t(
                'Detectamos que você provavelmente está no mercado {mercado}. Confirme ou escolha o outro mercado.',
              ).replace('{mercado}', t(MERCADO_LABEL_BASE[sugerido]))
            : t('Escolha o mercado para ver os valores da sua região.')}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3 pt-1">
        {OPCOES.map((op) => {
          const isSelected = data.mercado === op.value
          return (
            <button
              key={op.value}
              type="button"
              aria-pressed={isSelected}
              onClick={() => escolher(op.value)}
              className={`px-3.5 py-2 rounded-2xl border text-left transition-all flex items-center justify-between min-h-[52px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                isSelected
                  ? 'border-primary bg-[#1C2133] ring-2 ring-primary/40 shadow-glow'
                  : 'border-[#2A3047] bg-[#151926] hover:border-primary/50 hover:bg-[#1C2133]/80'
              }`}
            >
              <span className="flex flex-col">
                <span className="font-bold text-sm text-[#F2F4FA]">{t(op.titulo)}</span>
                <span className="text-xs text-muted-foreground">{t(op.desc)}</span>
              </span>
              {isSelected && (
                <span className="size-6 rounded-full bg-primary text-[#06251F] flex items-center justify-center shrink-0 animate-chip-pop">
                  <Check className="size-4 stroke-[3]" aria-hidden="true" />
                </span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
