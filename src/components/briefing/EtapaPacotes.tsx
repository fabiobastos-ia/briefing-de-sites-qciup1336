import { useCallback, useEffect, useState } from 'react'
import { Bot, Check, Clock, Loader2, Sparkles, TriangleAlert, UserRound } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { useBriefing } from '@/context/BriefingContext'
import { isLocale, makeT, type Locale } from '@/lib/i18n'
import {
  campoPacote,
  funcionalidadesPacote,
  listarPacotes,
  recomendarPacote,
  type PacoteComercial,
} from '@/services/comercial'

interface Props {
  mercado: 'br' | 'eu'
}

type LoadState = 'loading' | 'ready' | 'error'
type RecState = 'idle' | 'loading' | 'ready' | 'error'

// Etapa de pacotes: cards lidos da coleção `pacotes` do mercado ativo,
// recomendação da IA via backend e opção de valor livre.
export default function EtapaPacotes({ mercado }: Props) {
  const { data, updateData } = useBriefing()
  // Estreitamento seguro do idioma (BriefingData.idioma é string livre).
  const locale: Locale = isLocale(data.idioma) ? data.idioma : 'pt-BR'
  const t = makeT(locale)

  const [pacotes, setPacotes] = useState<PacoteComercial[]>([])
  const [loadState, setLoadState] = useState<LoadState>('loading')
  const [recState, setRecState] = useState<RecState>('idle')
  const [mostrarValorLivre, setMostrarValorLivre] = useState(!!data.investimentoLivre)

  const carregar = useCallback(async () => {
    setLoadState('loading')
    try {
      const lista = await listarPacotes(mercado)
      if (lista.length === 0) throw new Error('empty')
      setPacotes(lista)
      setLoadState('ready')
    } catch {
      setPacotes([])
      setLoadState('error')
    }
  }, [mercado])

  useEffect(() => {
    carregar()
  }, [carregar])

  // Se o mercado mudou, descarta escolha de outra moeda.
  useEffect(() => {
    if (data.pacoteEscolhido && !pacotes.some((p) => p.slug === data.pacoteEscolhido)) {
      updateData({ pacoteEscolhido: '', investimento: '' })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadState])

  const escolher = (slug: string) => {
    const mesmo = data.pacoteEscolhido === slug
    const pacote = pacotes.find((p) => p.slug === slug)
    updateData({
      pacoteEscolhido: mesmo ? '' : slug,
      investimento: mesmo ? '' : (pacote?.preco_exibicao ?? ''),
    })
  }

  const pedirRecomendacao = async () => {
    setRecState('loading')
    try {
      const rec = await recomendarPacote(mercado, data)
      updateData({ recomendacao: rec })
      setRecState('ready')
    } catch {
      updateData({ recomendacao: null })
      setRecState('error')
    }
  }

  const pacoteRecomendado = pacotes.find((p) => p.slug === data.recomendacao?.pacote)

  return (
    <div className="space-y-4">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-primary">
          {t('Pacotes e investimento')}
        </span>
        <h1 className="text-lg sm:text-2xl lg:text-3xl font-extrabold text-[#F2F4FA] tracking-tight leading-tight mt-1">
          {t('Escolha o pacote do seu projeto')}
        </h1>
        <p className="text-xs sm:text-base text-muted-foreground mt-1.5">
          {t('Os preços e prazos são carregados do nosso catálogo oficial para o seu mercado.')}
        </p>
      </div>

      {loadState === 'loading' && (
        <div className="p-6 rounded-2xl border border-[#2A3047] bg-[#151926] text-sm text-muted-foreground flex items-center gap-3">
          <Loader2 className="size-4 animate-spin text-primary" aria-hidden="true" />
          <span>{t('Carregando pacotes...')}</span>
        </div>
      )}

      {loadState === 'error' && (
        <div
          role="alert"
          className="p-4 rounded-2xl border border-destructive/40 bg-destructive/10 text-sm text-[#F2F4FA] space-y-3"
        >
          <p className="flex items-center gap-2 font-semibold">
            <TriangleAlert className="size-4 text-destructive" aria-hidden="true" />
            {t('Não foi possível carregar os pacotes agora.')}
          </p>
          <Button
            type="button"
            size="sm"
            onClick={carregar}
            className="h-9 rounded-xl bg-primary text-[#06251F] hover:bg-[#14B8A6] font-bold"
          >
            {t('Tentar novamente')}
          </Button>
        </div>
      )}

      {loadState === 'ready' && (
        <>
          <div className="grid grid-cols-1 gap-3 pt-1" role="radiogroup" aria-label={t('Pacotes')}>
            {pacotes.map((p) => {
              const isSelected = data.pacoteEscolhido === p.slug
              const isStart = p.slug === 'start'
              return (
                <button
                  key={p.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => escolher(p.slug)}
                  className={`p-4 rounded-2xl border text-left transition-all ${
                    isSelected
                      ? 'border-primary bg-[#1C2133] ring-2 ring-primary/40 shadow-glow'
                      : 'border-[#2A3047] bg-[#151926] hover:border-primary/50 hover:bg-[#1C2133]/80'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h2 className="font-extrabold text-base sm:text-lg text-[#F2F4FA]">
                          {p.nome}
                        </h2>
                        {isStart && (
                          <Badge className="bg-primary/15 text-primary border-primary/40 text-[10px] font-bold">
                            <Clock className="size-3 mr-1" aria-hidden="true" />
                            {t('Entrega em até 48h')}
                          </Badge>
                        )}
                      </div>
                      <p className="text-lg sm:text-xl font-extrabold text-primary mt-1">
                        {p.preco_exibicao}
                      </p>
                      <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                        {campoPacote(p, locale, 'resumo')}
                      </p>
                    </div>
                    {isSelected && (
                      <span className="size-6 rounded-full bg-primary text-[#06251F] flex items-center justify-center shrink-0 animate-chip-pop">
                        <Check className="size-4 stroke-[3]" aria-hidden="true" />
                      </span>
                    )}
                  </div>

                  {funcionalidadesPacote(p, locale).length > 0 && (
                    <div className="mt-3 pt-3 border-t border-[#2A3047]/60">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                        {t('Principais funcionalidades')}
                      </p>
                      <ul className="space-y-1">
                        {funcionalidadesPacote(p, locale).map((f) => (
                          <li
                            key={f}
                            className="text-xs sm:text-sm text-[#F2F4FA]/90 flex items-start gap-2"
                          >
                            <Check
                              className="size-3.5 mt-0.5 text-primary shrink-0"
                              aria-hidden="true"
                            />
                            <span>{f}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    <p className="text-muted-foreground flex items-start gap-1.5">
                      <UserRound
                        className="size-3.5 mt-0.5 text-primary shrink-0"
                        aria-hidden="true"
                      />
                      <span>
                        <strong className="text-[#F2F4FA] font-semibold">
                          {t('Perfil de cliente recomendado')}:{' '}
                        </strong>
                        {campoPacote(p, locale, 'perfil_cliente')}
                      </span>
                    </p>
                    <p className="text-muted-foreground flex items-start gap-1.5">
                      <Clock className="size-3.5 mt-0.5 text-primary shrink-0" aria-hidden="true" />
                      <span>
                        <strong className="text-[#F2F4FA] font-semibold">
                          {t('Prazo estimado')}:{' '}
                        </strong>
                        {campoPacote(p, locale, 'prazo_entrega')}
                        {isStart && (
                          <span className="block text-[11px] text-muted-foreground/80">
                            ({t('após confirmação, materiais e aprovação do briefing')})
                          </span>
                        )}
                      </span>
                    </p>
                  </div>
                </button>
              )
            })}
          </div>

          {/* Recomendação da IA */}
          <div className="space-y-2">
            <Button
              type="button"
              variant="outline"
              onClick={pedirRecomendacao}
              disabled={recState === 'loading'}
              className="w-full h-11 rounded-2xl border-primary/50 text-primary hover:bg-primary/10 hover:text-primary font-bold"
            >
              {recState === 'loading' ? (
                <>
                  <Loader2 className="size-4 animate-spin mr-2" aria-hidden="true" />
                  <span>{t('Carregando...')}</span>
                </>
              ) : (
                <>
                  <Sparkles className="size-4 mr-2" aria-hidden="true" />
                  <span>{t('Ver recomendação da IA')}</span>
                </>
              )}
            </Button>

            {data.recomendacao && (
              <div
                role="status"
                className="p-4 rounded-2xl border border-primary/40 bg-primary/10 animate-fade-rise"
              >
                <p className="text-xs font-bold uppercase tracking-wider text-primary flex items-center gap-1.5">
                  <Bot className="size-3.5" aria-hidden="true" />
                  {t('Recomendação da IA')}
                </p>
                {pacoteRecomendado && (
                  <p className="text-sm font-extrabold text-[#F2F4FA] mt-1.5">
                    {pacoteRecomendado.nome}
                  </p>
                )}
                {data.recomendacao.justificativa && (
                  <p className="text-xs sm:text-sm text-[#F2F4FA]/90 mt-1 leading-relaxed">
                    {data.recomendacao.justificativa}
                  </p>
                )}
                {data.recomendacao.casoEspecial && (
                  <p className="text-xs text-amber-300 mt-2 flex items-start gap-1.5">
                    <TriangleAlert className="size-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                    {t(
                      'Seu projeto tem particularidades: nossa equipe pode enviar uma proposta personalizada — a escolha do pacote continua livre.',
                    )}
                  </p>
                )}
              </div>
            )}

            {recState === 'error' && (
              <p role="alert" className="text-xs text-destructive font-medium">
                {t('Não foi possível obter a recomendação agora. Você pode continuar normalmente.')}
              </p>
            )}
          </div>

          {/* Valor livre opcional */}
          <div className="space-y-2">
            {!mostrarValorLivre ? (
              <button
                type="button"
                onClick={() => setMostrarValorLivre(true)}
                className="text-xs font-semibold text-muted-foreground underline underline-offset-2 hover:text-primary transition-colors"
              >
                {t('Prefiro informar um valor')}
              </button>
            ) : (
              <div className="p-4 rounded-2xl border border-[#2A3047] bg-[#151926] space-y-2 animate-fade-rise">
                <Label
                  htmlFor="investimento-livre"
                  className="text-sm font-semibold text-[#F2F4FA]"
                >
                  {t('Valor que você pretende investir (opcional)')}
                </Label>
                <Input
                  id="investimento-livre"
                  value={data.investimentoLivre}
                  onChange={(e) => updateData({ investimentoLivre: e.target.value })}
                  placeholder={t('Quanto você pretende investir?')}
                  className="bg-[#151926] border-[#2A3047] text-[#F2F4FA] focus-visible:ring-primary h-10"
                />
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
