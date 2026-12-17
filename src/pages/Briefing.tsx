import { useEffect, useState, useId } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Building2,
  ShoppingBag,
  Rocket,
  Palette,
  UtensilsCrossed,
  LayoutDashboard,
  CircleHelp,
  ArrowRight,
  ArrowLeft,
  Check,
  Pencil,
  Send,
  Loader2,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useBriefing, StepKey } from '@/context/BriefingContext'
import { formatPhoneBR, cleanPhoneDigits } from '@/lib/masks'
import { saveBriefing, buildWhatsAppMessage, comBlocoReferencias } from '@/services/briefings'
import { toast } from 'sonner'
import Logo from '@/components/Logo'

// Lista de tipos de site com ícones e descrições
const TIPOS_SITE = [
  {
    label: 'Institucional',
    desc: 'Apresentação profissional da sua empresa, serviços e história.',
    icon: Building2,
  },
  {
    label: 'Loja virtual',
    desc: 'Venda produtos online com catálogo, carrinho e pagamentos.',
    icon: ShoppingBag,
  },
  {
    label: 'Landing page',
    desc: 'Página única focada em converter visitantes em leads ou vendas.',
    icon: Rocket,
  },
  {
    label: 'Portfólio',
    desc: 'Destaque seus trabalhos, fotos e projetos de forma elegante.',
    icon: Palette,
  },
  {
    label: 'Cardápio digital',
    desc: 'Cardápio online com categorias, preços e pedidos via WhatsApp.',
    icon: UtensilsCrossed,
  },
  {
    label: 'Sistema/Painel',
    desc: 'Painel administrativo, área de membros ou sistema sob medida.',
    icon: LayoutDashboard,
  },
  {
    label: 'Outro',
    desc: 'Ideia personalizada ou necessidade diferente das opções acima.',
    icon: CircleHelp,
  },
]

const RAMOS_NEGOCIO = [
  'Alimentação',
  'Beleza e estética',
  'Saúde',
  'Moda',
  'Serviços',
  'Educação',
  'Tecnologia',
  'Construção',
  'Automotivo',
  'Outro',
]

const OBJETIVOS = [
  'Vender mais',
  'Atrair novos clientes',
  'Passar credibilidade',
  'Mostrar meus trabalhos',
  'Receber orçamentos e contatos',
  'Automatizar pedidos/agendamentos',
]

const SECOES_POR_TIPO: Record<string, string[]> = {
  Institucional: [
    'Home',
    'Sobre nós',
    'Serviços',
    'Equipe',
    'Depoimentos',
    'Galeria',
    'Blog',
    'FAQ',
    'Contato',
  ],
  'Loja virtual': [
    'Vitrine/Catálogo',
    'Página de produto',
    'Carrinho',
    'Checkout',
    'Cupons e promoções',
    'Rastreio de pedido',
    'Contato',
  ],
  'Landing page': [
    'Hero',
    'Benefícios',
    'Prova social',
    'Oferta/Preços',
    'FAQ',
    'Formulário de contato',
  ],
  Portfólio: ['Início', 'Sobre', 'Projetos', 'Galeria', 'Depoimentos', 'Contato'],
  'Cardápio digital': [
    'Destaques do dia',
    'Cardápio completo',
    'Sobre nós',
    'Avaliações',
    'Contato/WhatsApp',
  ],
  'Sistema/Painel': ['Login', 'Dashboard', 'Módulos personalizados', 'Relatórios', 'Configurações'],
  Outro: ['Home', 'Sobre', 'Serviços', 'Galeria', 'Contato'],
}

const ESTILOS_VISUAIS = [
  {
    title: 'Moderno e minimalista',
    desc: 'Linhas retas, espaços generosos e tipografia marcante.',
    preview: 'bg-gradient-to-r from-teal-500/20 to-teal-400/10 border-teal-500/30',
  },
  {
    title: 'Elegante e sofisticado',
    desc: 'Cores nobres, serifas delicadas e estética premium.',
    preview: 'bg-gradient-to-r from-amber-500/20 to-yellow-600/10 border-amber-500/30',
  },
  {
    title: 'Divertido e colorido',
    desc: 'Cores vibrantes, formas orgânicas e tom amigável.',
    preview:
      'bg-gradient-to-r from-pink-500/20 via-purple-500/20 to-cyan-500/20 border-pink-500/30',
  },
  {
    title: 'Corporativo e confiável',
    desc: 'Estrutura sóbria, azul corporativo e foco em resultados.',
    preview: 'bg-gradient-to-r from-blue-600/20 to-slate-500/20 border-blue-500/30',
  },
  {
    title: 'Ousado e impactante',
    desc: 'Contrastes fortes, tipografia gigante e visual marcante.',
    preview: 'bg-gradient-to-r from-red-500/20 to-orange-500/20 border-red-500/30',
  },
  {
    title: 'Clássico e aconchegante',
    desc: 'Tons acolhedores, texturas suaves e sensação de conforto.',
    preview: 'bg-gradient-to-r from-stone-500/20 to-amber-700/20 border-stone-500/30',
  },
]

const PALETAS_CORES = [
  {
    name: 'Neon noturno',
    colors: ['#0C0E14', '#2DD4BF', '#3B82F6', '#1E293B'],
  },
  {
    name: 'Oceano',
    colors: ['#0284C7', '#38BDF8', '#0F172A', '#E0F2FE'],
  },
  {
    name: 'Terracota',
    colors: ['#C2410C', '#EA580C', '#FDBA74', '#1C1917'],
  },
  {
    name: 'Floresta',
    colors: ['#15803D', '#4ADE80', '#064E3B', '#F0FDF4'],
  },
  {
    name: 'Minimal preto e branco',
    colors: ['#000000', '#262626', '#737373', '#FFFFFF'],
  },
  {
    name: 'Dourado royal',
    colors: ['#B45309', '#FBBF24', '#18181B', '#FEF3C7'],
  },
]

const CONTEUDO_OPCOES = [
  'Logo',
  'Fotos dos produtos/serviços',
  'Textos prontos',
  'Domínio próprio',
  'Perfis nas redes sociais',
  'Ainda não tenho nada',
]

const PRAZOS = ['Urgente (até 2 semanas)', 'Em 1 mês', 'Em 2 a 3 meses', 'Sem pressa']

import EtapaMercado from '@/components/briefing/EtapaMercado'
import EtapaPacotes from '@/components/briefing/EtapaPacotes'
import { EtapaReferencias } from '@/components/briefing/EtapaReferencias'
import { validarContato } from '@/lib/contato'
import { isLocale, makeT } from '@/lib/i18n'
import { enviarBriefingComercial } from '@/services/comercial'

export default function Briefing() {
  const {
    data,
    updateData,
    currentStepIndex,
    activeSteps,
    activeStep,
    direction,
    goNext,
    goBack,
    goToStepKey,
    returnToSummary,
    setEnviado,
    referenciasArquivos,
    setReferenciasArquivos,
  } = useBriefing()

  const navigate = useNavigate()
  const t = makeT(isLocale(data.idioma) ? data.idioma : 'pt-BR')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [contactErrors, setContactErrors] = useState<{
    nome?: string
    whatsapp?: string
    email?: string
  }>({})
  const [contactTouched, setContactTouched] = useState<{
    nome?: boolean
    whatsapp?: boolean
    email?: boolean
  }>({})

  const outroTipoId = useId()
  const negocioId = useId()
  const nomeClienteId = useId()
  const whatsappClienteId = useId()
  const emailClienteId = useId()

  useEffect(() => {
    document.title = `${t(activeStep.title)} | Briefing Orvy Lab`
  }, [activeStep.title, t])

  // Validação da etapa atual para habilitar "Continuar"
  const isStepValid = (): boolean => {
    switch (activeStep.key) {
      case 'mercado':
        return !!data.mercado

      case 'tipo':
        if (!data.tipo) return false
        if (data.tipo === 'Outro' && (!data.outroTipo || data.outroTipo.trim().length === 0)) {
          return false
        }
        return true

      case 'condicional_loja':
        return !!data.produtosFaixa && data.meiosPagamento.length > 0

      case 'condicional_cardapio':
        if (data.categoriasCardapio.length === 0 || !data.delivery) return false
        if (data.delivery === 'Sim' && data.entrega.length === 0) return false
        return true

      case 'ramo_negocio':
        return !!data.ramo && !!data.negocio && data.negocio.trim().length > 0

      case 'objetivo':
        return !!data.objetivo

      case 'secoes':
        return data.secoes.length > 0

      case 'estilo_paleta':
        return !!data.estilo && !!data.paleta

      case 'conteudo':
        return data.conteudo.length > 0

      case 'extras':
        return true // extras pode ser vazio ou ter seleções

      case 'prazo':
        return !!data.prazo

      case 'pacotes':
        return true // pode seguir sem escolher pacote (recomendação/valor livre opcionais)

      case 'contato': {
        const erros = validarContato(data)
        return !erros.nome && !erros.whatsapp
      }

      case 'resumo':
        return true

      default:
        return true
    }
  }

  // Tratamento da validação de contato
  const validateContactFields = () => {
    setContactErrors(validarContato(data))
    return Object.keys(validarContato(data)).length === 0
  }

  const handleContactBlur = (field: 'nome' | 'whatsapp' | 'email') => {
    setContactTouched((prev) => ({ ...prev, [field]: true }))
    validateContactFields()
  }

  const handleNextClick = () => {
    if (activeStep.key === 'contato') {
      setContactTouched({ nome: true, whatsapp: true, email: true })
      if (!validateContactFields()) return
    }
    goNext()
  }

  // Ação final: Enviar pelo WhatsApp
  const handleSendWhatsApp = async () => {
    setIsSubmitting(true)
    try {
      let message: string
      if (referenciasArquivos.length > 0) {
        // Com imagens: o campo "referencias" só grava num create público (updateRule nula),
        // então o create multipart ÚNICO de saveBriefing é o caminho — a falha do
        // endpoint comercial não muda isso. saveBriefing já repete sem as imagens
        // se o create com elas falhar; a submissão nunca bloqueia o cliente.
        const saveRes = await saveBriefing(data, { arquivos: referenciasArquivos })
        if (!saveRes.success) {
          toast.warning(
            t('Aviso: o briefing foi preparado mas houve falha ao registrar cópia online.'),
          )
        }
        message = comBlocoReferencias(
          buildWhatsAppMessage(data),
          saveRes.id,
          saveRes.referenciasSalvas ?? [],
          data.idioma,
        )
      } else {
        try {
          // 1. Envia ao endpoint comercial (salva briefings enriquecidos + mensagem no idioma)
          const res = await enviarBriefingComercial((data.mercado || 'br') as 'br' | 'eu', data)
          message = res.mensagem
        } catch (comercialErr) {
          console.error('Falha no endpoint comercial, usando fallback local:', comercialErr)
          // 2. Fallback: salva direto na coleção e monta mensagem local
          const saveRes = await saveBriefing(data)
          if (!saveRes.success) {
            toast.warning(
              t('Aviso: o briefing foi preparado mas houve falha ao registrar cópia online.'),
            )
          }
          message = buildWhatsAppMessage(data)
        }
      }

      // 3. Abrir WhatsApp
      const encoded = encodeURIComponent(message)
      const whatsappUrl = `https://wa.me/5551992276199?text=${encoded}`
      window.open(whatsappUrl, '_blank', 'noopener,noreferrer')

      // 4. Marcar como enviado e redirecionar para confirmação
      setEnviado(true)
      navigate('/confirmacao')
    } catch (err) {
      console.error('Erro ao enviar:', err)
      toast.error(t('Ocorreu um erro ao processar o envio. Tente novamente.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  // Alternância de conteúdo com exclusividade para "Ainda não tenho nada"
  const toggleConteudo = (item: string) => {
    if (item === 'Ainda não tenho nada') {
      updateData({ conteudo: ['Ainda não tenho nada'] })
    } else {
      const filtered = data.conteudo.filter((c) => c !== 'Ainda não tenho nada')
      if (filtered.includes(item)) {
        updateData({ conteudo: filtered.filter((c) => c !== item) })
      } else {
        updateData({ conteudo: [...filtered, item] })
      }
    }
  }

  // Filtro de extras: se for loja virtual, omite "Pagamentos online"
  const EXTRAS_OPCOES = [
    'WhatsApp',
    'Instagram',
    'Blog',
    ...(data.tipo !== 'Loja virtual' ? ['Pagamentos online'] : []),
    'Área administrativa',
  ]

  const animationClass = direction === 'forward' ? 'animate-step-in' : 'animate-step-back'

  return (
    <div className="flex-1 flex flex-col py-2.5 sm:py-8 px-4 sm:px-6">
      <div className="container max-w-[1100px] mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-start">
        {/* Coluna Esquerda Desktop (Checklist visual e apoio sofisticado) */}
        <aside
          aria-label={t('Etapas do briefing')}
          className="hidden lg:flex lg:col-span-4 flex-col gap-6 sticky top-24 p-6 rounded-2xl border border-[#2A3047] bg-[#151926]/80 backdrop-blur-md"
        >
          <div>
            <Logo size="md" />
            <p className="text-xs uppercase tracking-wider text-muted-foreground font-semibold mt-3">
              {t('Briefing de Criação')}
            </p>
            <h2 className="text-xl font-bold text-[#F2F4FA] mt-1">
              {t('Etapa')} {currentStepIndex + 1} {t('de')} {activeSteps.length}
            </h2>
          </div>

          <div className="space-y-1.5 pt-2 border-t border-[#2A3047]/60">
            {activeSteps.map((step, idx) => {
              const isPast = idx < currentStepIndex
              const isCurrent = idx === currentStepIndex
              return (
                <div
                  key={step.key}
                  className={`flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                    isCurrent
                      ? 'bg-primary/15 text-primary border border-primary/30'
                      : isPast
                        ? 'text-[#F2F4FA]/80 hover:bg-[#1C2133]'
                        : 'text-muted-foreground/60'
                  }`}
                >
                  <div
                    className={`size-5 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 ${
                      isPast
                        ? 'bg-primary text-[#06251F]'
                        : isCurrent
                          ? 'border border-primary text-primary'
                          : 'border border-[#2A3047] text-muted-foreground'
                    }`}
                  >
                    {isPast ? <Check className="size-3 stroke-[3]" /> : idx + 1}
                  </div>
                  <span className="truncate">{t(step.title)}</span>
                </div>
              )
            })}
          </div>
        </aside>

        {/* Coluna Direita: Pergunta Atual */}
        <div className="w-full lg:col-span-8 max-w-[640px] mx-auto flex flex-col min-h-[420px] sm:min-h-[520px] lg:min-h-0">
          <div key={activeStep.key} className={`step-viewport ${animationClass}`}>
            {/* ETAPA 0: MERCADO (BR/EU) */}
            {activeStep.key === 'mercado' && <EtapaMercado />}

            {/* ETAPA 1: TIPO DE SITE */}
            {activeStep.key === 'tipo' && (
              <div className="space-y-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-primary">
                    {t('Etapa 1 de')} {activeSteps.length}
                  </span>
                  <h1 className="text-lg sm:text-2xl lg:text-3xl font-extrabold text-[#F2F4FA] tracking-tight leading-tight mt-1">
                    {t('Qual o tipo de site que você precisa?')}
                  </h1>
                  <p className="text-xs sm:text-base text-muted-foreground mt-1.5">
                    {t(
                      'Escolha a opção que melhor descreve o seu projeto. As etapas seguintes vão se adaptar a essa escolha.',
                    )}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-1.5 sm:gap-3 pt-1">
                  {TIPOS_SITE.map((item) => {
                    const isSelected = data.tipo === item.label
                    const Icon = item.icon
                    return (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => updateData({ tipo: item.label })}
                        className={`px-2 sm:px-3 py-1.5 rounded-2xl border text-left transition-all flex items-center justify-between gap-2 min-h-[38px] sm:min-h-[40px] ${
                          isSelected
                            ? 'border-primary bg-[#1C2133] ring-2 ring-primary/40 shadow-glow'
                            : 'border-[#2A3047] bg-[#151926] hover:border-primary/50 hover:bg-[#1C2133]/80'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <span
                            className={`p-1 sm:p-1.5 rounded-lg shrink-0 ${
                              isSelected ? 'bg-primary text-[#06251F]' : 'bg-[#1C2133] text-primary'
                            }`}
                          >
                            <Icon className="size-4" aria-hidden="true" />
                          </span>
                          <span className="min-w-0">
                            <span className="block font-bold text-xs sm:text-sm text-[#F2F4FA] leading-tight">
                              {t(item.label)}
                            </span>
                            <span className="hidden sm:block text-xs text-muted-foreground leading-snug line-clamp-2">
                              {t(item.desc)}
                            </span>
                          </span>
                        </span>
                        {isSelected && (
                          <span className="size-5 rounded-full bg-primary text-[#06251F] flex items-center justify-center shrink-0 animate-chip-pop">
                            <Check className="size-3.5 stroke-[3]" />
                          </span>
                        )}
                      </button>
                    )
                  })}
                </div>

                {data.tipo === 'Outro' && (
                  <div className="p-4 rounded-2xl border border-primary/40 bg-[#1C2133] space-y-2 animate-fade-rise">
                    <Label htmlFor={outroTipoId} className="text-sm font-semibold text-[#F2F4FA]">
                      {t('Descreva brevemente o que você precisa')}{' '}
                      <span className="text-primary">*</span>
                    </Label>
                    <Input
                      id={outroTipoId}
                      value={data.outroTipo}
                      onChange={(e) => updateData({ outroTipo: e.target.value })}
                      placeholder={t('Ex: Plataforma para reserva de salas e agendamentos...')}
                      className="bg-[#151926] border-[#2A3047] text-[#F2F4FA] focus-visible:ring-primary h-10"
                    />
                  </div>
                )}
              </div>
            )}

            {/* ETAPA CONDICIONAL: LOJA VIRTUAL */}
            {activeStep.key === 'condicional_loja' && (
              <div className="space-y-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-primary">
                    {t('Detalhes da Loja')}
                  </span>
                  <h1 className="text-lg sm:text-2xl lg:text-3xl font-extrabold text-[#F2F4FA] tracking-tight mt-1">
                    {t('Sobre a sua Loja Virtual')}
                  </h1>
                  <p className="text-xs sm:text-base text-muted-foreground mt-1.5">
                    {t(
                      'Essas informações nos ajudam a dimensionar a melhor plataforma de e-commerce para você.',
                    )}
                  </p>
                </div>

                {/* Quantidade de produtos */}
                <div className="space-y-2">
                  <p className="text-xs sm:text-sm font-bold text-[#F2F4FA] uppercase tracking-wide">
                    {t('1. Quantidade estimada de produtos')}
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {['Até 20', '20 a 100', '100 a 500', 'Mais de 500'].map((qty) => {
                      const isSelected = data.produtosFaixa === qty
                      return (
                        <button
                          key={qty}
                          type="button"
                          onClick={() => updateData({ produtosFaixa: qty })}
                          className={`min-h-[38px] px-3 py-1.5 rounded-full border text-xs sm:text-sm font-bold transition-all text-center ${
                            isSelected
                              ? 'bg-primary text-[#06251F] border-primary shadow-glow animate-chip-pop'
                              : 'bg-[#151926] text-[#F2F4FA] border-[#2A3047] hover:border-primary/50'
                          }`}
                        >
                          {t(qty)}
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Meios de pagamento */}
                <div className="space-y-2">
                  <p className="text-xs sm:text-sm font-bold text-[#F2F4FA] uppercase tracking-wide">
                    {t('2. Meios de pagamento desejados')}{' '}
                    <span className="text-xs font-normal text-muted-foreground lowercase">
                      {t('(multi-seleção)')}
                    </span>
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      'Pix',
                      'Cartão de crédito',
                      'Boleto',
                      'Mercado Pago / PagSeguro',
                      'Link de pagamento',
                      'Ainda não sei',
                    ].map((meio) => {
                      const isSelected = data.meiosPagamento.includes(meio)
                      return (
                        <button
                          key={meio}
                          type="button"
                          onClick={() => {
                            if (isSelected) {
                              updateData({
                                meiosPagamento: data.meiosPagamento.filter((m) => m !== meio),
                              })
                            } else {
                              updateData({ meiosPagamento: [...data.meiosPagamento, meio] })
                            }
                          }}
                          className={`min-h-[38px] px-3 py-1.5 rounded-full border text-xs sm:text-sm font-semibold transition-all text-center flex items-center justify-center gap-1.5 ${
                            isSelected
                              ? 'bg-primary text-[#06251F] border-primary shadow-glow animate-chip-pop'
                              : 'bg-[#151926] text-[#F2F4FA] border-[#2A3047] hover:border-primary/50'
                          }`}
                        >
                          {isSelected && <Check className="size-3.5 stroke-[3]" />}
                          <span>{t(meio)}</span>
                        </button>
                      )
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* ETAPA CONDICIONAL: CARDÁPIO DIGITAL */}
            {activeStep.key === 'condicional_cardapio' && (
              <div className="space-y-3">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-primary">
                    {t('Detalhes do Cardápio')}
                  </span>
                  <h1 className="text-lg sm:text-2xl lg:text-3xl font-extrabold text-[#F2F4FA] tracking-tight mt-1">
                    {t('Sobre o seu Cardápio Digital')}
                  </h1>
                  <p className="text-xs sm:text-base text-muted-foreground mt-1.5">
                    {t('Configure os tipos de pratos e a forma como você atende seus clientes.')}
                  </p>
                </div>

                {/* Categorias do cardápio */}
                <div className="space-y-2">
                  <p className="text-xs sm:text-sm font-bold text-[#F2F4FA] uppercase tracking-wide">
                    {t('1. Categorias do cardápio')}{' '}
                    <span className="text-xs font-normal text-muted-foreground lowercase">
                      {t('(multi-seleção)')}
                    </span>
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      'Entradas',
                      'Pratos principais',
                      'Hambúrgueres/Pizzas',
                      'Bebidas',
                      'Sobremesas',
                      'Combos e promoções',
                      'Outros',
                    ].map((cat) => {
                      const isSelected = data.categoriasCardapio.includes(cat)
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => {
                            if (isSelected) {
                              updateData({
                                categoriasCardapio: data.categoriasCardapio.filter(
                                  (c) => c !== cat,
                                ),
                              })
                            } else {
                              updateData({
                                categoriasCardapio: [...data.categoriasCardapio, cat],
                              })
                            }
                          }}
                          className={`min-h-[38px] px-3 py-1.5 rounded-full border text-xs sm:text-sm font-semibold transition-all text-center flex items-center justify-center gap-1.5 ${
                            isSelected
                              ? 'bg-primary text-[#06251F] border-primary shadow-glow animate-chip-pop'
                              : 'bg-[#151926] text-[#F2F4FA] border-[#2A3047] hover:border-primary/50'
                          }`}
                        >
                          {isSelected && <Check className="size-3.5 stroke-[3]" />}
                          <span>{t(cat)}</span>
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Delivery */}
                <div className="space-y-2 pt-2 border-t border-[#2A3047]/60">
                  <p className="text-xs sm:text-sm font-bold text-[#F2F4FA] uppercase tracking-wide">
                    {t('2. Você quer receber pedidos para entrega?')}
                  </p>
                  <div className="grid grid-cols-2 gap-2 max-w-[320px]">
                    {['Sim', 'Não'].map((opt) => {
                      const isSelected = data.delivery === opt
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => updateData({ delivery: opt })}
                          className={`min-h-[38px] px-3 py-1.5 rounded-full border text-sm font-bold transition-all text-center ${
                            isSelected
                              ? 'bg-primary text-[#06251F] border-primary shadow-glow animate-chip-pop'
                              : 'bg-[#151926] text-[#F2F4FA] border-[#2A3047] hover:border-primary/50'
                          }`}
                        >
                          {t(opt)}
                        </button>
                      )
                    })}
                  </div>

                  {data.delivery === 'Sim' && (
                    <div className="space-y-2 pt-2 animate-fade-rise">
                      <p className="text-xs font-bold text-muted-foreground uppercase tracking-wide">
                        {t('Como o cliente pede? (multi-seleção)')}
                      </p>
                      <div className="grid grid-cols-3 gap-1.5">
                        {['Pelo WhatsApp', 'Pelo site', 'Por telefone'].map((canal) => {
                          const isSelected = data.entrega.includes(canal)
                          return (
                            <button
                              key={canal}
                              type="button"
                              onClick={() => {
                                if (isSelected) {
                                  updateData({
                                    entrega: data.entrega.filter((e) => e !== canal),
                                  })
                                } else {
                                  updateData({ entrega: [...data.entrega, canal] })
                                }
                              }}
                              className={`min-h-[38px] px-3 py-1.5 rounded-full border text-xs sm:text-sm font-semibold transition-all flex items-center justify-center gap-1.5 ${
                                isSelected
                                  ? 'bg-primary text-[#06251F] border-primary shadow-glow'
                                  : 'bg-[#151926] text-[#F2F4FA] border-[#2A3047] hover:border-primary/50'
                              }`}
                            >
                              {isSelected && <Check className="size-3.5 stroke-[3]" />}
                              <span>{t(canal)}</span>
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ETAPA: RAMO E NOME DO NEGÓCIO */}
            {activeStep.key === 'ramo_negocio' && (
              <div className="space-y-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-primary">
                    {t('Identidade')}
                  </span>
                  <h1 className="text-lg sm:text-2xl lg:text-3xl font-extrabold text-[#F2F4FA] tracking-tight mt-1">
                    {t('Qual o seu ramo e o nome do seu negócio?')}
                  </h1>
                  <p className="text-xs sm:text-base text-muted-foreground mt-1.5">
                    {t('Conte-nos sobre a sua marca para alinharmos o design ao seu setor.')}
                  </p>
                </div>

                {/* Nome do negócio */}
                <div className="space-y-2">
                  <Label
                    htmlFor={negocioId}
                    className="text-sm font-bold text-[#F2F4FA] uppercase tracking-wide"
                  >
                    {t('Nome do negócio')} <span className="text-primary">*</span>
                  </Label>
                  <Input
                    id={negocioId}
                    value={data.negocio}
                    onChange={(e) => updateData({ negocio: e.target.value })}
                    placeholder={t('Ex: Orvy Doces, Doceria Bonbon...')}
                    className="bg-[#151926] border-[#2A3047] text-[#F2F4FA] focus-visible:ring-primary h-11 text-base"
                    autoFocus
                  />
                </div>

                {/* Ramo */}
                <div className="space-y-2">
                  <p className="text-xs sm:text-sm font-bold text-[#F2F4FA] uppercase tracking-wide">
                    {t('Ramo de atuação')} <span className="text-primary">*</span>
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {RAMOS_NEGOCIO.map((ramo) => {
                      const isSelected = data.ramo === ramo
                      return (
                        <button
                          key={ramo}
                          type="button"
                          onClick={() => updateData({ ramo })}
                          className={`min-h-[38px] px-3 py-1.5 rounded-full border text-xs sm:text-sm font-semibold transition-all text-center ${
                            isSelected
                              ? 'bg-primary text-[#06251F] border-primary shadow-glow animate-chip-pop'
                              : 'bg-[#151926] text-[#F2F4FA] border-[#2A3047] hover:border-primary/50'
                          }`}
                        >
                          {t(ramo)}
                        </button>
                      )
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* ETAPA: OBJETIVO PRINCIPAL */}
            {activeStep.key === 'objetivo' && (
              <div className="space-y-3">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-primary">
                    {t('Objetivo')}
                  </span>
                  <h1 className="text-lg sm:text-2xl lg:text-3xl font-extrabold text-[#F2F4FA] tracking-tight leading-tight mt-1">
                    {t('Qual o objetivo principal do site?')}
                  </h1>
                  <p className="text-xs sm:text-base text-muted-foreground mt-1.5">
                    {t('Todo site bem sucedido é construído em torno de uma meta clara.')}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3 pt-1">
                  {OBJETIVOS.map((obj) => {
                    const isSelected = data.objetivo === obj
                    return (
                      <button
                        key={obj}
                        type="button"
                        onClick={() => updateData({ objetivo: obj })}
                        className={`px-3.5 py-1.5 rounded-2xl border text-left transition-all flex items-center justify-between min-h-[40px] ${
                          isSelected
                            ? 'border-primary bg-[#1C2133] ring-2 ring-primary/40 shadow-glow'
                            : 'border-[#2A3047] bg-[#151926] hover:border-primary/50 hover:bg-[#1C2133]/80'
                        }`}
                      >
                        <span className="font-bold text-sm text-[#F2F4FA] pr-2">{t(obj)}</span>
                        {isSelected && (
                          <span className="size-6 rounded-full bg-primary text-[#06251F] flex items-center justify-center shrink-0 animate-chip-pop">
                            <Check className="size-4 stroke-[3]" />
                          </span>
                        )}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            {/* ETAPA: SEÇÕES DESEJADAS */}
            {activeStep.key === 'secoes' && (
              <div className="space-y-3">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-primary">
                    {t('Estrutura')}
                  </span>
                  <h1 className="text-lg sm:text-2xl lg:text-3xl font-extrabold text-[#F2F4FA] tracking-tight leading-tight mt-1">
                    {t('Quais seções você gostaria no site?')}
                  </h1>
                  <p className="text-xs sm:text-base text-muted-foreground mt-1.5">
                    {t(
                      'Selecione todas as seções que você considera importantes para a sua página.',
                    )}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  {(SECOES_POR_TIPO[data.tipo] || SECOES_POR_TIPO['Outro']).map((secao) => {
                    const isSelected = data.secoes.includes(secao)
                    return (
                      <button
                        key={secao}
                        type="button"
                        onClick={() => {
                          if (isSelected) {
                            updateData({ secoes: data.secoes.filter((s) => s !== secao) })
                          } else {
                            updateData({ secoes: [...data.secoes, secao] })
                          }
                        }}
                        className={`min-h-[38px] px-3 py-1.5 rounded-full border text-xs sm:text-sm font-semibold transition-all text-center flex items-center justify-center gap-1.5 ${
                          isSelected
                            ? 'bg-primary text-[#06251F] border-primary shadow-glow animate-chip-pop'
                            : 'bg-[#151926] text-[#F2F4FA] border-[#2A3047] hover:border-primary/50'
                        }`}
                      >
                        {isSelected && <Check className="size-4 stroke-[3]" />}
                        <span>{t(secao)}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            {/* ETAPA: ESTILO VISUAL E PALETA */}
            {activeStep.key === 'estilo_paleta' && (
              <div className="space-y-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-primary">
                    {t('Design')}
                  </span>
                  <h1 className="text-lg sm:text-2xl lg:text-3xl font-extrabold text-[#F2F4FA] tracking-tight mt-1">
                    {t('Estilo visual e paleta de cores')}
                  </h1>
                  <p className="text-xs sm:text-base text-muted-foreground mt-1.5">
                    {t('Escolha a atmosfera que mais combina com a sua marca.')}
                  </p>
                </div>

                {/* Estilo */}
                <div className="space-y-2">
                  <p className="text-xs sm:text-sm font-bold text-[#F2F4FA] uppercase tracking-wide">
                    {t('1. Estilo do layout')}
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {ESTILOS_VISUAIS.map((item) => {
                      const isSelected = data.estilo === item.title
                      return (
                        <button
                          key={item.title}
                          type="button"
                          onClick={() => updateData({ estilo: item.title })}
                          className={`p-1.5 sm:p-2 rounded-2xl border text-left transition-all flex flex-col justify-between ${
                            isSelected
                              ? 'border-primary bg-[#1C2133] ring-2 ring-primary/40 shadow-glow'
                              : 'border-[#2A3047] bg-[#151926] hover:border-primary/50'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-xs sm:text-sm text-[#F2F4FA] leading-tight">
                              {t(item.title)}
                            </span>
                            {isSelected && (
                              <span className="size-5 rounded-full bg-primary text-[#06251F] flex items-center justify-center shrink-0">
                                <Check className="size-3.5 stroke-[3]" />
                              </span>
                            )}
                          </div>
                          <p className="hidden sm:block text-xs text-muted-foreground">
                            {t(item.desc)}
                          </p>
                          <div
                            className={`h-1 sm:h-1.5 w-full rounded-full border ${item.preview}`}
                          />
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Paleta */}
                <div className="space-y-2 pt-2 border-t border-[#2A3047]/60">
                  <p className="text-xs sm:text-sm font-bold text-[#F2F4FA] uppercase tracking-wide">
                    {t('2. Paleta de cores sugerida')}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {PALETAS_CORES.map((paleta) => {
                      const isSelected = data.paleta === paleta.name
                      return (
                        <button
                          key={paleta.name}
                          type="button"
                          onClick={() => updateData({ paleta: paleta.name })}
                          className={`px-2.5 py-1.5 rounded-full border transition-all flex items-center gap-2 ${
                            isSelected
                              ? 'border-primary bg-[#1C2133] ring-2 ring-primary/40 shadow-glow'
                              : 'border-[#2A3047] bg-[#151926] hover:border-primary/50'
                          }`}
                        >
                          <span className="font-bold text-xs text-[#F2F4FA] leading-tight">
                            {t(paleta.name)}
                          </span>
                          <span className="flex items-center gap-1 shrink-0">
                            {paleta.colors.map((c, idx) => (
                              <span
                                key={idx}
                                className="size-2.5 rounded-full border border-black/20"
                                style={{ backgroundColor: c }}
                              />
                            ))}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* ETAPA: CONTEÚDO QUE JÁ POSSUI */}
            {activeStep.key === 'conteudo' && (
              <div className="space-y-3">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-primary">
                    {t('Material')}
                  </span>
                  <h1 className="text-lg sm:text-2xl lg:text-3xl font-extrabold text-[#F2F4FA] tracking-tight leading-tight mt-1">
                    {t('O que você já possui para o site?')}
                  </h1>
                  <p className="text-xs sm:text-base text-muted-foreground mt-1.5">
                    {t(
                      'Não se preocupe se ainda não tiver tudo pronto. Nós também podemos ajudar com logos e textos!',
                    )}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  {CONTEUDO_OPCOES.map((item) => {
                    const isSelected = data.conteudo.includes(item)
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => toggleConteudo(item)}
                        className={`min-h-[40px] px-3.5 py-1.5 rounded-2xl border text-left font-semibold text-sm transition-all flex items-center justify-between ${
                          isSelected
                            ? 'bg-primary text-[#06251F] border-primary shadow-glow animate-chip-pop'
                            : 'bg-[#151926] text-[#F2F4FA] border-[#2A3047] hover:border-primary/50'
                        }`}
                      >
                        <span>{t(item)}</span>
                        {isSelected && <Check className="size-4 stroke-[3]" />}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            {/* ETAPA: FUNCIONALIDADES EXTRAS */}
            {activeStep.key === 'extras' && (
              <div className="space-y-3">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-primary">
                    {t('Recursos')}
                  </span>
                  <h1 className="text-lg sm:text-2xl lg:text-3xl font-extrabold text-[#F2F4FA] tracking-tight leading-tight mt-1">
                    {t('Funcionalidades extras desejadas')}
                  </h1>
                  <p className="text-xs sm:text-base text-muted-foreground mt-1.5">
                    {t(
                      'Selecione as integrações que gostaria de incluir. Você pode continuar mesmo sem marcar nenhuma.',
                    )}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  {EXTRAS_OPCOES.map((extra) => {
                    const isSelected = data.extras.includes(extra)
                    return (
                      <button
                        key={extra}
                        type="button"
                        onClick={() => {
                          if (isSelected) {
                            updateData({ extras: data.extras.filter((e) => e !== extra) })
                          } else {
                            updateData({ extras: [...data.extras, extra] })
                          }
                        }}
                        className={`min-h-[40px] px-3.5 py-1.5 rounded-2xl border text-left font-semibold text-sm transition-all flex items-center justify-between ${
                          isSelected
                            ? 'bg-primary text-[#06251F] border-primary shadow-glow animate-chip-pop'
                            : 'bg-[#151926] text-[#F2F4FA] border-[#2A3047] hover:border-primary/50'
                        }`}
                      >
                        <span>{t(extra)}</span>
                        {isSelected && <Check className="size-4 stroke-[3]" />}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            {/* ETAPA: PRAZO DESEJADO */}
            {activeStep.key === 'prazo' && (
              <div className="space-y-3">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-primary">
                    {t('Cronograma')}
                  </span>
                  <h1 className="text-lg sm:text-2xl lg:text-3xl font-extrabold text-[#F2F4FA] tracking-tight leading-tight mt-1">
                    {t('Qual o prazo desejado para lançamento?')}
                  </h1>
                  <p className="text-xs sm:text-base text-muted-foreground mt-1.5">
                    {t('Informe a urgência do seu projeto para organizarmos nosso calendário.')}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  {PRAZOS.map((prazo) => {
                    const isSelected = data.prazo === prazo
                    return (
                      <button
                        key={prazo}
                        type="button"
                        onClick={() => updateData({ prazo })}
                        className={`min-h-[40px] px-3 py-1.5 rounded-2xl border text-left font-semibold text-sm transition-all flex items-center justify-between ${
                          isSelected
                            ? 'bg-primary text-[#06251F] border-primary shadow-glow animate-chip-pop'
                            : 'bg-[#151926] text-[#F2F4FA] border-[#2A3047] hover:border-primary/50'
                        }`}
                      >
                        <span>{t(prazo)}</span>
                        {isSelected && <Check className="size-4 stroke-[3]" />}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            {/* ETAPA: PACOTES E INVESTIMENTO (catálogo do mercado ativo) */}
            {activeStep.key === 'pacotes' && data.mercado && (
              <EtapaPacotes mercado={data.mercado as 'br' | 'eu'} />
            )}

            {/* ETAPA: NOME E WHATSAPP DO CLIENTE */}
            {activeStep.key === 'contato' && (
              <div className="space-y-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-primary">
                    {t('Contato')}
                  </span>
                  <h1 className="text-lg sm:text-2xl lg:text-3xl font-extrabold text-[#F2F4FA] tracking-tight leading-tight mt-1">
                    {t('Quem vai receber a proposta?')}
                  </h1>
                  <p className="text-xs sm:text-base text-muted-foreground mt-1.5">
                    {t(
                      'Seus dados serão usados exclusivamente para enviarmos o orçamento sob medida.',
                    )}
                  </p>
                </div>

                <div className="space-y-3 pt-1">
                  {/* Nome */}
                  <div className="space-y-1">
                    <Label htmlFor={nomeClienteId} className="text-sm font-semibold text-[#F2F4FA]">
                      {t('Seu nome completo')} <span className="text-primary">*</span>
                    </Label>
                    <Input
                      id={nomeClienteId}
                      value={data.nome}
                      onChange={(e) => updateData({ nome: e.target.value })}
                      onBlur={() => handleContactBlur('nome')}
                      placeholder={t('Ex: Ana Silva')}
                      autoComplete="name"
                      aria-invalid={!!(contactTouched.nome && contactErrors.nome)}
                      className="bg-[#151926] border-[#2A3047] text-[#F2F4FA] focus-visible:ring-primary h-10 text-base"
                    />
                    {contactTouched.nome && contactErrors.nome && (
                      <p className="text-xs text-destructive font-medium mt-1">
                        {t(contactErrors.nome)}
                      </p>
                    )}
                  </div>

                  {/* WhatsApp */}
                  <div className="space-y-1">
                    <Label
                      htmlFor={whatsappClienteId}
                      className="text-sm font-semibold text-[#F2F4FA]"
                    >
                      {t('Seu WhatsApp')} <span className="text-primary">*</span>
                    </Label>
                    <Input
                      id={whatsappClienteId}
                      type="tel"
                      inputMode="numeric"
                      value={data.whatsapp}
                      onChange={(e) => updateData({ whatsapp: formatPhoneBR(e.target.value) })}
                      onBlur={() => handleContactBlur('whatsapp')}
                      placeholder="(51) 99999-9999"
                      autoComplete="tel-national"
                      aria-invalid={!!(contactTouched.whatsapp && contactErrors.whatsapp)}
                      className="bg-[#151926] border-[#2A3047] text-[#F2F4FA] focus-visible:ring-primary h-10 text-base"
                    />
                    {contactTouched.whatsapp && contactErrors.whatsapp && (
                      <p className="text-xs text-destructive font-medium mt-1">
                        {t(contactErrors.whatsapp)}
                      </p>
                    )}
                  </div>

                  {/* E-mail (opcional, validação simples) */}
                  <div className="space-y-1">
                    <Label
                      htmlFor={emailClienteId}
                      className="text-sm font-semibold text-[#F2F4FA]"
                    >
                      {t('E-mail (opcional)')}
                    </Label>
                    <Input
                      id={emailClienteId}
                      type="email"
                      value={data.email}
                      onChange={(e) => updateData({ email: e.target.value })}
                      onBlur={() => handleContactBlur('email')}
                      placeholder="voce@empresa.com"
                      autoComplete="email"
                      aria-invalid={!!(contactTouched.email && contactErrors.email)}
                      className="bg-[#151926] border-[#2A3047] text-[#F2F4FA] focus-visible:ring-primary h-10 text-base"
                    />
                    {contactTouched.email && contactErrors.email && (
                      <p className="text-xs text-destructive font-medium mt-1">
                        {t(contactErrors.email)}
                      </p>
                    )}
                  </div>

                  {/* Interesse em manutenção (SIM/NÃO, sem preço) */}
                  <div className="space-y-2 pt-2 border-t border-[#2A3047]/60">
                    <p className="text-sm font-semibold text-[#F2F4FA]">
                      {t('Quero saber sobre planos de manutenção')}
                    </p>
                    <div className="grid grid-cols-2 gap-2 max-w-[320px]">
                      {[
                        { value: 'Sim', label: t('Sim, quero saber mais') },
                        { value: 'Não', label: t('Não por enquanto') },
                      ].map((opt) => {
                        const isSelected = data.interesseManutencao === opt.value
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            aria-pressed={isSelected}
                            onClick={() =>
                              updateData({ interesseManutencao: isSelected ? '' : opt.value })
                            }
                            className={`min-h-[38px] px-3 py-1.5 rounded-full border text-sm font-bold transition-all text-center ${
                              isSelected
                                ? 'bg-primary text-[#06251F] border-primary shadow-glow animate-chip-pop'
                                : 'bg-[#151926] text-[#F2F4FA] border-[#2A3047] hover:border-primary/50'
                            }`}
                          >
                            {opt.label}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ETAPA: REFERÊNCIAS VISUAIS (opcional) */}
            {activeStep.key === 'referencias' && (
              <EtapaReferencias
                locale={isLocale(data.idioma) ? data.idioma : 'pt-BR'}
                arquivos={referenciasArquivos}
                onChange={setReferenciasArquivos}
                onSkip={goNext}
              />
            )}

            {/* ETAPA: RESUMO (REVISÃO EDITÁVEL E ENVIO WHATSAPP) */}
            {activeStep.key === 'resumo' && (
              <div className="space-y-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-primary">
                    {t('Revisão')}
                  </span>
                  <h1 className="text-lg sm:text-2xl lg:text-3xl font-extrabold text-[#F2F4FA] tracking-tight leading-tight mt-1">
                    {t('Confira o resumo do seu briefing')}
                  </h1>
                  <p className="text-xs sm:text-base text-muted-foreground mt-1.5">
                    {t(
                      'Revise as informações antes de enviar. Você pode editar qualquer bloco com um clique.',
                    )}
                  </p>
                </div>

                <div className="space-y-2 pt-1 max-h-[calc(100dvh-300px)] overflow-y-auto pr-0.5">
                  {/* Bloco 1: Tipo */}
                  <div className="p-4 rounded-2xl border border-[#2A3047] bg-[#151926] flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        {t('Tipo de site')}
                      </p>
                      <p className="text-base font-bold text-[#F2F4FA] mt-1">{t(data.tipo)}</p>
                      {data.tipo === 'Outro' && data.outroTipo && (
                        <p className="text-xs text-muted-foreground mt-1">{data.outroTipo}</p>
                      )}
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => goToStepKey('tipo', true)}
                      aria-label={t('Editar tipo de site')}
                      className="text-primary hover:bg-[#1C2133] hover:text-primary rounded-lg text-xs"
                    >
                      <Pencil className="size-3.5 mr-1" />
                      {t('Editar')}
                    </Button>
                  </div>

                  {/* Bloco Loja Virtual se aplicável */}
                  {data.tipo === 'Loja virtual' && (
                    <div className="p-4 rounded-2xl border border-[#2A3047] bg-[#151926] flex items-start justify-between gap-4">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                          {t('Produtos e Pagamentos')}
                        </p>
                        <p className="text-sm font-semibold text-[#F2F4FA] mt-1">
                          {t('Produtos')}:{' '}
                          <span className="font-normal text-muted-foreground">
                            {t(data.produtosFaixa || 'Não informado')}
                          </span>
                        </p>
                        <p className="text-sm font-semibold text-[#F2F4FA] mt-1">
                          {t('Pagamentos')}:{' '}
                          <span className="font-normal text-muted-foreground">
                            {data.meiosPagamento?.map((m) => t(m)).join(', ') || t('Nenhum')}
                          </span>
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => goToStepKey('condicional_loja', true)}
                        aria-label={t('Editar produtos e pagamentos da loja')}
                        className="text-primary hover:bg-[#1C2133] hover:text-primary rounded-lg text-xs"
                      >
                        <Pencil className="size-3.5 mr-1" />
                        {t('Editar')}
                      </Button>
                    </div>
                  )}

                  {/* Bloco Cardápio Digital se aplicável */}
                  {data.tipo === 'Cardápio digital' && (
                    <div className="p-4 rounded-2xl border border-[#2A3047] bg-[#151926] flex items-start justify-between gap-4">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                          {t('Cardápio e Delivery')}
                        </p>
                        <p className="text-sm font-semibold text-[#F2F4FA] mt-1">
                          {t('Categorias')}:{' '}
                          <span className="font-normal text-muted-foreground">
                            {data.categoriasCardapio?.map((c) => t(c)).join(', ') || t('Nenhuma')}
                          </span>
                        </p>
                        <p className="text-sm font-semibold text-[#F2F4FA] mt-1">
                          {t('Delivery')}:{' '}
                          <span className="font-normal text-muted-foreground">
                            {t(data.delivery)}{' '}
                            {data.entrega?.length
                              ? `(${data.entrega.map((e) => t(e)).join(', ')})`
                              : ''}
                          </span>
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => goToStepKey('condicional_cardapio', true)}
                        aria-label={t('Editar cardápio e delivery')}
                        className="text-primary hover:bg-[#1C2133] hover:text-primary rounded-lg text-xs"
                      >
                        <Pencil className="size-3.5 mr-1" />
                        {t('Editar')}
                      </Button>
                    </div>
                  )}

                  {/* Bloco Ramo e Negócio */}
                  <div className="p-4 rounded-2xl border border-[#2A3047] bg-[#151926] flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        {t('Negócio e Ramo')}
                      </p>
                      <p className="text-base font-bold text-[#F2F4FA] mt-1">{data.negocio}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{t(data.ramo)}</p>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => goToStepKey('ramo_negocio', true)}
                      aria-label={t('Editar negócio e ramo')}
                      className="text-primary hover:bg-[#1C2133] hover:text-primary rounded-lg text-xs"
                    >
                      <Pencil className="size-3.5 mr-1" />
                      {t('Editar')}
                    </Button>
                  </div>

                  {/* Bloco Objetivo */}
                  <div className="p-4 rounded-2xl border border-[#2A3047] bg-[#151926] flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        {t('Objetivo Principal')}
                      </p>
                      <p className="text-sm font-semibold text-[#F2F4FA] mt-1">
                        {t(data.objetivo)}
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => goToStepKey('objetivo', true)}
                      aria-label={t('Editar objetivo principal')}
                      className="text-primary hover:bg-[#1C2133] hover:text-primary rounded-lg text-xs"
                    >
                      <Pencil className="size-3.5 mr-1" />
                      {t('Editar')}
                    </Button>
                  </div>

                  {/* Bloco Seções */}
                  <div className="p-4 rounded-2xl border border-[#2A3047] bg-[#151926] flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        {t('Seções desejadas')}
                      </p>
                      <p className="text-sm font-semibold text-[#F2F4FA] mt-1">
                        {data.secoes?.map((s) => t(s)).join(', ') || t('Não informado')}
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => goToStepKey('secoes', true)}
                      aria-label={t('Editar seções desejadas')}
                      className="text-primary hover:bg-[#1C2133] hover:text-primary rounded-lg text-xs"
                    >
                      <Pencil className="size-3.5 mr-1" />
                      {t('Editar')}
                    </Button>
                  </div>

                  {/* Bloco Estilo e Cores */}
                  <div className="p-4 rounded-2xl border border-[#2A3047] bg-[#151926] flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        {t('Estilo e Cores')}
                      </p>
                      <p className="text-sm font-semibold text-[#F2F4FA] mt-1">
                        {t(data.estilo)} ·{' '}
                        <span className="text-primary font-normal">{t(data.paleta)}</span>
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => goToStepKey('estilo_paleta', true)}
                      aria-label={t('Editar estilo e cores')}
                      className="text-primary hover:bg-[#1C2133] hover:text-primary rounded-lg text-xs"
                    >
                      <Pencil className="size-3.5 mr-1" />
                      {t('Editar')}
                    </Button>
                  </div>

                  {/* Bloco Conteúdo e Extras */}
                  <div className="p-4 rounded-2xl border border-[#2A3047] bg-[#151926] flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        {t('Conteúdo & Extras')}
                      </p>
                      <p className="text-xs text-[#F2F4FA] mt-1">
                        <strong className="text-muted-foreground">{t('Já possui:')}</strong>{' '}
                        {data.conteudo?.map((c) => t(c)).join(', ') || t('Nenhum')}
                      </p>
                      <p className="text-xs text-[#F2F4FA] mt-1">
                        <strong className="text-muted-foreground">{t('Extras:')}</strong>{' '}
                        {data.extras?.length
                          ? data.extras.map((e) => t(e)).join(', ')
                          : t('Nenhuma')}
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => goToStepKey('conteudo', true)}
                      aria-label={t('Editar conteúdo que já possui')}
                      className="text-primary hover:bg-[#1C2133] hover:text-primary rounded-lg text-xs"
                    >
                      <Pencil className="size-3.5 mr-1" />
                      {t('Editar')}
                    </Button>
                  </div>

                  {/* Bloco Prazo */}
                  <div className="p-4 rounded-2xl border border-[#2A3047] bg-[#151926] flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        {t('Prazo')}
                      </p>
                      <p className="text-sm font-semibold text-[#F2F4FA] mt-1">
                        <span className="font-normal text-muted-foreground">
                          {t(data.prazo || 'Não informado')}
                        </span>
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => goToStepKey('prazo', true)}
                      aria-label={t('Editar prazo')}
                      className="text-primary hover:bg-[#1C2133] hover:text-primary rounded-lg text-xs"
                    >
                      <Pencil className="size-3.5 mr-1" />
                      {t('Editar')}
                    </Button>
                  </div>

                  {/* Bloco Mercado */}
                  <div className="p-4 rounded-2xl border border-[#2A3047] bg-[#151926] flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        {t('Mercado')}
                      </p>
                      <p className="text-sm font-semibold text-[#F2F4FA] mt-1">
                        {data.mercado === 'eu'
                          ? t('Europa (€)')
                          : data.mercado === 'br'
                            ? t('Brasil (R$)')
                            : t('Não informado')}
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => goToStepKey('mercado', true)}
                      aria-label={t('Editar mercado')}
                      className="text-primary hover:bg-[#1C2133] hover:text-primary rounded-lg text-xs"
                    >
                      <Pencil className="size-3.5 mr-1" />
                      {t('Editar')}
                    </Button>
                  </div>

                  {/* Bloco Pacote escolhido */}
                  <div className="p-4 rounded-2xl border border-[#2A3047] bg-[#151926] flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        {t('Pacote escolhido')}
                      </p>
                      <p className="text-sm font-semibold text-[#F2F4FA] mt-1">
                        {data.pacoteEscolhido
                          ? data.pacoteEscolhido.charAt(0).toUpperCase() +
                            data.pacoteEscolhido.slice(1)
                          : t('Não escolhido')}
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => goToStepKey('pacotes', true)}
                      aria-label={t('Editar pacote')}
                      className="text-primary hover:bg-[#1C2133] hover:text-primary rounded-lg text-xs"
                    >
                      <Pencil className="size-3.5 mr-1" />
                      {t('Editar')}
                    </Button>
                  </div>

                  {/* Bloco Recomendação da IA (justificativa curta) */}
                  <div className="p-4 rounded-2xl border border-[#2A3047] bg-[#151926] flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        {t('Recomendação da IA')}
                      </p>
                      <p className="text-sm font-semibold text-[#F2F4FA] mt-1">
                        <span className="font-normal text-muted-foreground">
                          {data.recomendacao?.justificativa || t('Não informado')}
                        </span>
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => goToStepKey('pacotes', true)}
                      aria-label={t('Editar recomendação')}
                      className="text-primary hover:bg-[#1C2133] hover:text-primary rounded-lg text-xs"
                    >
                      <Pencil className="size-3.5 mr-1" />
                      {t('Editar')}
                    </Button>
                  </div>

                  {/* Bloco Investimento estimado (copiado dos dados do pacote) */}
                  <div className="p-4 rounded-2xl border border-[#2A3047] bg-[#151926] flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        {t('Investimento estimado')}
                      </p>
                      <p className="text-sm font-semibold text-[#F2F4FA] mt-1">
                        <span className="font-normal text-muted-foreground">
                          {data.investimento || data.investimentoLivre || t('Não informado')}
                        </span>
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => goToStepKey('pacotes', true)}
                      aria-label={t('Editar investimento')}
                      className="text-primary hover:bg-[#1C2133] hover:text-primary rounded-lg text-xs"
                    >
                      <Pencil className="size-3.5 mr-1" />
                      {t('Editar')}
                    </Button>
                  </div>

                  {/* Bloco Contato */}
                  <div className="p-4 rounded-2xl border border-[#2A3047] bg-[#151926] flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        {t('Seus Dados de Contato')}
                      </p>
                      <p className="text-base font-bold text-[#F2F4FA] mt-1">{data.nome}</p>
                      <p className="text-xs text-primary font-medium mt-0.5">{data.whatsapp}</p>
                      {data.email && (
                        <p className="text-xs text-muted-foreground mt-0.5">{data.email}</p>
                      )}
                      {data.interesseManutencao && (
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {t('Interesse em manutenção')}:{' '}
                          {data.interesseManutencao === 'Sim'
                            ? t('Sim, quero saber mais')
                            : t('Não por enquanto')}
                        </p>
                      )}
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => goToStepKey('contato', true)}
                      aria-label={t('Editar dados de contato')}
                      className="text-primary hover:bg-[#1C2133] hover:text-primary rounded-lg text-xs"
                    >
                      <Pencil className="size-3.5 mr-1" />
                      {t('Editar')}
                    </Button>
                  </div>
                </div>

                {/* Botão gigante verde do WhatsApp */}
                <div className="pt-2">
                  <Button
                    type="button"
                    onClick={handleSendWhatsApp}
                    disabled={isSubmitting}
                    className="w-full h-12 rounded-2xl bg-whatsapp hover:bg-[#1FAF52] text-[#06281A] font-extrabold text-base shadow-whatsapp transition-all active:scale-[0.99] border-0 flex items-center justify-center gap-3"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="size-6 animate-spin" />
                        <span>{t('Enviando...')}</span>
                      </>
                    ) : (
                      <>
                        <Send className="size-6" />
                        <span>{t('Enviar pelo WhatsApp')}</span>
                      </>
                    )}
                  </Button>
                  <p className="text-xs text-center text-muted-foreground mt-2.5">
                    {t(
                      'O WhatsApp abrirá com a mensagem pré-formatada para o número (51) 99227-6199',
                    )}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Navegação Inferior (Voltar e Continuar) - Presente em todas as etapas exceto Resumo */}
          {activeStep.key !== 'resumo' && (
            <div className="flex items-center justify-between gap-4 pt-2 mt-2 border-t border-[#2A3047]/60">
              <Button
                type="button"
                variant="ghost"
                onClick={goBack}
                disabled={currentStepIndex === 0}
                className={`h-10 px-3.5 rounded-xl text-sm font-semibold ${
                  currentStepIndex === 0
                    ? 'opacity-0 pointer-events-none'
                    : 'text-muted-foreground hover:text-[#F2F4FA] hover:bg-[#1C2133]'
                }`}
              >
                <ArrowLeft className="size-4 mr-2" />
                {t('Voltar')}
              </Button>

              <Button
                type="button"
                onClick={handleNextClick}
                disabled={!isStepValid()}
                className="h-10 sm:h-11 px-5 sm:px-6 rounded-2xl bg-primary text-[#06251F] hover:bg-[#14B8A6] font-bold text-base shadow-glow disabled:opacity-40 disabled:cursor-not-allowed transition-all w-full sm:w-auto ml-auto"
              >
                <span>{t(returnToSummary ? 'Voltar ao Resumo' : 'Continuar')}</span>
                <ArrowRight className="size-4 ml-2" />
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
