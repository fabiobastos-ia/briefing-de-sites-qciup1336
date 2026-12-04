import { useEffect, useRef } from 'react'
import { Outlet, useLocation, Link } from 'react-router-dom'
import { MessageSquare } from 'lucide-react'
import Logo from './Logo'
import { useBriefing } from '@/context/BriefingContext'
import { isLocale, makeT } from '@/lib/i18n'

// Bandeiras do seletor compacto de idioma (mesma lista da página inicial).
const IDIOMAS = [
  { locale: 'pt-BR', flag: '🇧🇷', label: 'Português' },
  { locale: 'en', flag: '🇺🇸', label: 'English' },
  { locale: 'es', flag: '🇪🇸', label: 'Español' },
] as const

export default function Layout() {
  const { pathname } = useLocation()
  const mainRef = useRef<HTMLElement>(null)
  const lastPath = useRef(pathname)
  const { progressPercentage, activeStep, data, updateData } = useBriefing()
  const t = makeT(isLocale(data.idioma) ? data.idioma : 'pt-BR')

  const isBriefing = pathname === '/briefing'
  const isHomeOrConfirmation = pathname === '/' || pathname === '/confirmacao'

  useEffect(() => {
    if (lastPath.current === pathname) return
    lastPath.current = pathname
    window.scrollTo({ top: 0, behavior: 'instant' })
    mainRef.current?.focus({ preventScroll: true })
  }, [pathname])

  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground relative selection:bg-primary/20 selection:text-primary">
      {/* Skip link acessível */}
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-background focus:px-4 focus:py-2 focus:ring-2 focus:ring-ring focus:text-primary"
      >
        {t('Pular para o conteúdo')}
      </a>

      {/* Header Fixo (~64px) */}
      <header className="sticky top-0 z-40 w-full h-16 border-b border-[#2A3047]/60 bg-[#0C0E14]/90 backdrop-blur-md">
        <div className="container h-full max-w-[1100px] flex items-center justify-between px-4 sm:px-6">
          <Logo size="sm" />

          {/* Seletor compacto de idioma: troca sem perder respostas.
              Na home (/) fica oculto porque já há um grupo de bandeiras no topo da página. */}
          <div
            role="group"
            aria-label={t('Escolha o idioma da interface')}
            className={`flex items-center gap-1 mr-2 ${pathname === '/' ? 'hidden' : 'flex'}`}
          >
            {IDIOMAS.map((opt) => {
              const isActive = data.idioma === opt.locale
              return (
                <button
                  key={opt.locale}
                  type="button"
                  aria-pressed={isActive}
                  aria-label={`${t(opt.label)} — ${t('Escolha o idioma da interface')}`}
                  title={`${t(opt.label)} (${t('Idioma')})`}
                  onClick={() => updateData({ idioma: opt.locale })}
                  className={`min-h-[32px] min-w-[36px] px-1.5 py-1 rounded-full text-base leading-none transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                    isActive
                      ? 'bg-primary/15 ring-1 ring-primary'
                      : 'opacity-60 hover:opacity-100 hover:bg-[#1C2133]'
                  }`}
                >
                  <span aria-hidden="true">{opt.flag}</span>
                </button>
              )
            })}
          </div>

          {/* Botão discreto de WhatsApp à direita */}
          <a
            href="https://wa.me/5551992276199"
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t('Falar conosco no WhatsApp (abre em nova aba)')}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-[#2A3047] hover:border-whatsapp/60 bg-[#151926] hover:bg-[#1C2133] text-sm font-medium text-foreground transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-whatsapp"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-whatsapp opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-whatsapp"></span>
            </span>
            <MessageSquare className="size-4 text-whatsapp" aria-hidden="true" />
            <span className="hidden sm:inline text-xs font-semibold text-muted-foreground hover:text-foreground">
              WhatsApp
            </span>
          </a>
        </div>

        {/* Barra de progresso logo abaixo do header apenas na rota /briefing */}
        {isBriefing && (
          <div
            className="w-full h-1 bg-[#1C2133] relative overflow-hidden"
            role="progressbar"
            aria-valuenow={progressPercentage}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`${t('Progresso do briefing')}: ${progressPercentage}% (${t(activeStep.title)})`}
          >
            <div
              className="h-full bg-primary transition-all duration-400 ease-out progress-bar-sheen shadow-[0_0_12px_rgba(45,212,191,0.6)]"
              style={{ width: `${Math.max(5, progressPercentage)}%` }}
            />
          </div>
        )}
      </header>

      {/* Conteúdo principal */}
      <main
        id="main"
        ref={mainRef}
        tabIndex={-1}
        className="flex-1 flex flex-col focus:outline-none"
      >
        <Outlet />
      </main>

      {/* Rodapé mínimo (apenas em / e /confirmacao) */}
      {isHomeOrConfirmation && (
        <footer className="w-full border-t border-[#2A3047]/40 bg-[#0C0E14] py-6 text-center text-xs text-muted-foreground">
          <div className="container max-w-[1100px] flex flex-col sm:flex-row items-center justify-between gap-3 px-4">
            <p>
              © {new Date().getFullYear()} Orvy Lab · {t('Todos os direitos reservados')}
            </p>
            <a
              href="https://wa.me/5551992276199"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-primary transition-colors inline-flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary rounded px-1"
            >
              <MessageSquare className="size-3.5 text-whatsapp" aria-hidden="true" />
              <span>(51) 99227-6199</span>
            </a>
          </div>
        </footer>
      )}
    </div>
  )
}
