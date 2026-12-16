import { useEffect } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { MessageSquare, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useBriefing } from '@/context/BriefingContext'
import { isLocale, makeT } from '@/lib/i18n'

export default function Confirmacao() {
  const { data, enviado, resetBriefing } = useBriefing()
  const navigate = useNavigate()
  // Sem dados de briefing carregados, cai no idioma padrão da HOME ('en') em vez de
  // ler `data.idioma` de um valor ausente.
  const idioma = isLocale(data?.idioma) ? data.idioma : 'en'
  const t = makeT(idioma)

  useEffect(() => {
    if (enviado) {
      document.title = `${t('Briefing Enviado com Sucesso')} | Orvy Lab`
    }
  }, [enviado, t])

  const handleRestart = () => {
    resetBriefing()
    navigate('/')
  }

  // Acesso direto ao link sem briefing enviado: volta para a home.
  if (!enviado) {
    return <Navigate to="/" replace />
  }

  return (
    <div className="relative flex-1 flex flex-col justify-center items-center px-4 py-12 sm:py-20 text-center">
      {/* Glow suave verde no fundo */}
      <div
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[420px] h-[420px] rounded-full bg-whatsapp/15 blur-[120px] -z-10"
        aria-hidden="true"
      />

      <div className="w-full max-w-[560px] mx-auto flex flex-col items-center">
        {/* Círculo verde animado com check SVG desenhado */}
        <div className="relative size-24 sm:size-28 rounded-full bg-whatsapp/15 border-2 border-whatsapp/40 flex items-center justify-center mb-8 shadow-whatsapp animate-chip-pop">
          <svg
            className="size-12 sm:size-14 text-whatsapp"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <polyline points="20 6 9 17 4 12" className="animate-check-draw" />
          </svg>
        </div>

        {/* Título e mensagem */}
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#F2F4FA] mb-4">
          {t('Recebemos seu briefing!')}
        </h1>

        <p className="text-base sm:text-lg text-[#9AA3C0] leading-relaxed mb-6 max-w-[460px]">
          {t(
            'Sua proposta será respondida em breve. Se não abrir automaticamente a conversa no WhatsApp, chame a gente pelo botão abaixo.',
          )}
        </p>

        {/* Linha de caso especial: proposta personalizada pelo time */}
        {data.recomendacao?.casoEspecial && (
          <p
            role="status"
            className="mb-8 px-4 py-3 rounded-2xl border border-amber-300/40 bg-amber-300/10 text-sm text-amber-200 max-w-[460px] flex items-start gap-2 text-left"
          >
            <span aria-hidden="true">✨</span>
            <span>
              {t('Nosso time vai analisar seu projeto e enviar uma proposta personalizada.')}
            </span>
          </p>
        )}

        {/* Botões de Ação */}
        <div className="flex flex-col sm:flex-row items-center gap-3.5 w-full max-w-[400px]">
          <Button
            asChild
            size="lg"
            className="w-full h-14 rounded-2xl bg-whatsapp hover:bg-[#1FAF52] text-[#06281A] font-bold text-base shadow-whatsapp border-0"
          >
            <a
              href="https://wa.me/5551992276199"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2.5"
            >
              <MessageSquare className="size-5" aria-hidden="true" />
              <span>{t('Falar no WhatsApp')}</span>
            </a>
          </Button>

          <Button
            type="button"
            variant="ghost"
            onClick={handleRestart}
            className="w-full sm:w-auto h-12 rounded-xl text-muted-foreground hover:text-foreground hover:bg-[#1C2133] font-semibold text-sm"
          >
            <RotateCcw className="size-4 mr-2" aria-hidden="true" />
            {t('Recomeçar')}
          </Button>
        </div>
      </div>
    </div>
  )
}
