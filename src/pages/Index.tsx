import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ShieldCheck, Zap, Sparkles } from 'lucide-react'
import logoOrvyLab from '@/assets/file000000007290820ea4762e16aed785d4-81365.png'
import { Button } from '@/components/ui/button'
import { useBriefing } from '@/context/BriefingContext'
import { isLocale, makeT } from '@/lib/i18n'

// Chips de idioma: escolha explícita do visitante, independente do mercado.
const IDIOMAS = [
  { locale: 'pt-BR', flag: '🇧🇷', label: 'Português' },
  { locale: 'en', flag: '🇺🇸', label: 'English' },
  { locale: 'es', flag: '🇪🇸', label: 'Español' },
] as const

export default function Index() {
  const { data, updateData } = useBriefing()
  // Padrão da HOME é INGLÊS quando o visitante ainda não escolheu idioma;
  // a escolha explícita (bandeiras) prevalece e é preservada na navegação.
  const t = makeT(isLocale(data?.idioma) ? data.idioma : 'en')

  useEffect(() => {
    document.title = t('Orvy Lab | Briefing Rápido para Criação de Sites')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data?.idioma])

  return (
    <div className="relative flex-1 flex flex-col justify-center items-center px-4 py-12 sm:py-20 overflow-hidden">
      {/* Glow radial teal decorativo ao fundo conforme especificação */}
      <div
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] sm:w-[700px] sm:h-[700px] rounded-full bg-primary/10 blur-[120px] -z-10"
        aria-hidden="true"
      />

      <div className="w-full max-w-[680px] mx-auto flex flex-col items-center text-center">
        {/* Seletor de idioma: ÚNICO grupo de bandeiras, no topo da página (o header não duplica na rota /) */}
        <div
          role="group"
          aria-label={t('Escolha o idioma da interface')}
          className="flex flex-wrap items-center justify-center gap-2 mb-6 sm:mb-8 animate-fade-rise"
        >
          {IDIOMAS.map((opt) => {
            const isActive = data?.idioma === opt.locale
            return (
              <button
                key={opt.locale}
                type="button"
                aria-pressed={isActive}
                onClick={() => updateData({ idioma: opt.locale })}
                className={`min-h-[40px] px-3.5 py-1.5 rounded-full border text-sm font-semibold transition-all flex items-center gap-2 ${
                  isActive
                    ? 'bg-primary text-[#06251F] border-primary shadow-glow'
                    : 'bg-[#151926] text-[#F2F4FA] border-[#2A3047] hover:border-primary/50'
                }`}
              >
                <span aria-hidden="true" className="text-base leading-none">
                  {opt.flag}
                </span>
                <span>{t(opt.label)}</span>
              </button>
            )
          })}
        </div>

        {/* Logotipo oficial Orvy Lab em destaque (blend screen remove o fundo preto do PNG) */}
        <div className="mb-8 sm:mb-10 animate-fade-rise [animation-delay:60ms]">
          <Link
            to="/briefing"
            className="inline-flex focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-2xl"
            aria-label="Orvy Lab"
          >
            <img
              src={logoOrvyLab}
              alt="Orvy Lab"
              width={320}
              height={320}
              className="w-[220px] sm:w-[320px] h-auto aspect-square object-contain mix-blend-screen"
            />
          </Link>
        </div>

        {/* Headline */}
        <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#F2F4FA] leading-[1.15] mb-5 animate-fade-rise [animation-delay:120ms]">
          {t('Vamos criar o site do seu negócio')}
        </h1>

        {/* Subtítulo */}
        <p className="text-base sm:text-xl text-[#9AA3C0] max-w-[540px] leading-relaxed mb-6 sm:mb-8 animate-fade-rise [animation-delay:180ms]">
          {t('Responda algumas perguntas rápidas e receba uma proposta sob medida.')}{' '}
          <strong className="text-[#F2F4FA] font-medium">{t('Leva menos de 3 minutos.')}</strong>
        </p>

        {/* Botão gigante primário "Iniciar briefing" */}
        <div className="w-full max-w-[420px] mb-12 sm:mb-16 animate-fade-rise [animation-delay:240ms]">
          <Button
            asChild
            size="lg"
            className="w-full h-14 sm:h-16 text-lg font-bold rounded-2xl bg-primary text-[#06251F] hover:bg-[#14B8A6] shadow-glow transition-all active:scale-[0.98] border-0"
          >
            <Link to="/briefing" className="inline-flex items-center justify-center gap-3">
              <span>{t('Iniciar briefing')}</span>
              <ArrowRight
                className="size-5 transition-transform group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
          </Button>
        </div>

        {/* Três mini-indicadores com ícones e textos curtos */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 w-full max-w-[620px] animate-fade-rise [animation-delay:300ms]">
          <div className="flex items-center justify-center sm:justify-start gap-3 p-3.5 rounded-xl border border-[#2A3047] bg-[#151926]/70 backdrop-blur-sm">
            <div className="p-2 rounded-lg bg-primary/10 text-primary">
              <ShieldCheck className="size-5" aria-hidden="true" />
            </div>
            <div className="text-left">
              <p className="text-xs text-muted-foreground uppercase font-semibold">
                {t('Garantia')}
              </p>
              <p className="text-sm font-semibold text-[#F2F4FA]">{t('Sem compromisso')}</p>
            </div>
          </div>

          <div className="flex items-center justify-center sm:justify-start gap-3 p-3.5 rounded-xl border border-[#2A3047] bg-[#151926]/70 backdrop-blur-sm">
            <div className="p-2 rounded-lg bg-primary/10 text-primary">
              <Zap className="size-5" aria-hidden="true" />
            </div>
            <div className="text-left">
              <p className="text-xs text-muted-foreground uppercase font-semibold">
                {t('Agilidade')}
              </p>
              <p className="text-sm font-semibold text-[#F2F4FA]">{t('Resposta rápida')}</p>
            </div>
          </div>

          <div className="flex items-center justify-center sm:justify-start gap-3 p-3.5 rounded-xl border border-[#2A3047] bg-[#151926]/70 backdrop-blur-sm">
            <div className="p-2 rounded-lg bg-primary/10 text-primary">
              <Sparkles className="size-5" aria-hidden="true" />
            </div>
            <div className="text-left">
              <p className="text-xs text-muted-foreground uppercase font-semibold">
                {t('Exclusivo')}
              </p>
              <p className="text-sm font-semibold text-[#F2F4FA]">{t('Sob medida')}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
