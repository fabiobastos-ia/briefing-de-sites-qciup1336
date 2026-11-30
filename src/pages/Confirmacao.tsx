import { useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { MessageSquare, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useBriefing } from '@/context/BriefingContext'

export default function Confirmacao() {
  const { enviado, resetBriefing } = useBriefing()
  const navigate = useNavigate()

  useEffect(() => {
    document.title = 'Briefing Enviado com Sucesso | Studio Site'
    if (!enviado) {
      navigate('/', { replace: true })
    }
  }, [enviado, navigate])

  const handleRestart = () => {
    resetBriefing()
    navigate('/')
  }

  if (!enviado) {
    return null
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
          Recebemos seu briefing!
        </h1>

        <p className="text-base sm:text-lg text-[#9AA3C0] leading-relaxed mb-8 max-w-[460px]">
          Sua proposta será respondida em breve. Se não abrir automaticamente a conversa no
          WhatsApp, chame a gente pelo botão abaixo.
        </p>

        {/* Botões de Ação */}
        <div className="flex flex-col sm:flex-row items-center gap-3.5 w-full max-w-[400px]">
          <Button
            asChild
            size="lg"
            className="w-full h-14 rounded-2xl bg-whatsapp hover:bg-[#1FAF52] text-[#06281A] font-bold text-base shadow-whatsapp border-0"
          >
            <a
              href="https://wa.me/51992276199"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2.5"
            >
              <MessageSquare className="size-5" aria-hidden="true" />
              <span>Falar no WhatsApp</span>
            </a>
          </Button>

          <Button
            type="button"
            variant="ghost"
            onClick={handleRestart}
            className="w-full sm:w-auto h-12 rounded-xl text-muted-foreground hover:text-foreground hover:bg-[#1C2133] font-semibold text-sm"
          >
            <RotateCcw className="size-4 mr-2" aria-hidden="true" />
            Recomeçar
          </Button>
        </div>
      </div>
    </div>
  )
}
