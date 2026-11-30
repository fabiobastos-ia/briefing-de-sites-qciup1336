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
  CheckCircle2,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useBriefing, StepKey } from '@/context/BriefingContext'
import { formatPhoneBR, cleanPhoneDigits } from '@/lib/masks'
import { saveBriefing, buildWhatsAppMessage } from '@/services/briefings'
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

const FAIXAS_INVESTIMENTO = [
  'Até R$ 2.000',
  'R$ 2.000 a R$ 5.000',
  'R$ 5.000 a R$ 10.000',
  'Acima de R$ 10.000',
  'Ainda não defini',
]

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
  } = useBriefing()

  const navigate = useNavigate()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [contactErrors, setContactErrors] = useState<{ nome?: string; whatsapp?: string }>({})
  const [contactTouched, setContactTouched] = useState<{ nome?: boolean; whatsapp?: boolean }>({})

  const outroTipoId = useId()
  const negocioId = useId()
  const nomeClienteId = useId()
  const whatsappClienteId = useId()

  useEffect(() => {
    document.title = `${activeStep.title} | Briefing Studio Site`
  }, [activeStep.title])

  // Microinteração: auto-avanço após 300ms em seleções únicas
  const triggerAutoAdvance = () => {
    setTimeout(() => {
      goNext()
    }, 300)
  }

  // Validação da etapa atual para habilitar "Continuar"
  const isStepValid = (): boolean => {
    switch (activeStep.key) {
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

      case 'investimento':
        return !!data.investimento

      case 'contato': {
        const cleanPhone = cleanPhoneDigits(data.whatsapp)
        const validName = data.nome.trim().length >= 2
        const validPhone = cleanPhone.length >= 10 && cleanPhone.length <= 11
        return validName && validPhone
      }

      case 'resumo':
        return true

      default:
        return true
    }
  }

  // Tratamento da validação de contato
  const validateContactFields = () => {
    const errors: { nome?: string; whatsapp?: string } = {}
    if (!data.nome || data.nome.trim().length < 2) {
      errors.nome = 'Por favor, informe seu nome (mínimo 2 caracteres).'
    }
    const cleanPhone = cleanPhoneDigits(data.whatsapp)
    if (!cleanPhone || cleanPhone.length < 10 || cleanPhone.length > 11) {
      errors.whatsapp = 'Informe um WhatsApp válido com DDD, ex: (51) 99999-9999.'
    }
    setContactErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleContactBlur = (field: 'nome' | 'whatsapp') => {
    setContactTouched((prev) => ({ ...prev, [field]: true }))
    validateContactFields()
  }

  const handleNextClick = () => {
    if (activeStep.key === 'contato') {
      setContactTouched({ nome: true, whatsapp: true })
      if (!validateContactFields()) return
    }
    goNext()
  }

  // Ação final: Enviar pelo WhatsApp
  const handleSendWhatsApp = async () => {
    setIsSubmitting(true)
    try {
      // 1. Salvar no PocketBase
      const saveRes = await saveBriefing(data)
      if (!saveRes.success) {
        toast.warning('Aviso: o briefing foi preparado mas houve falha ao registrar cópia online.')
      }

      // 2. Montar mensagem e abrir WhatsApp
      const message = buildWhatsAppMessage(data)
      const encoded = encodeURIComponent(message)
      const whatsappUrl = `https://wa.me/51992276199?text=${encoded}`

      // Abrir em nova aba
      window.open(whatsappUrl, '_blank', 'noopener,noreferrer')

      // 3. Marcar como enviado e redirecionar para confirmação
      setEnviado(true)
      navigate('/confirmacao')
    } catch (err) {
      console.error('Erro ao enviar:', err)
      toast.error('Ocorreu um erro ao processar o envio. Tente novamente.')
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
    <div className="flex-1 flex flex-col justify-between py-6 sm:py-10 px-4 sm:px-6">
      <div className="container max-w-[1100px] mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Coluna Esquerda Desktop (Checklist visual e apoio sofisticado) */}
        <aside
          aria-label="Etapas do briefing"
          className="hidden lg:flex lg:col-span-4 flex-col gap-6 sticky top-24 p-6 rounded-2xl border border-[#2A3047] bg-[#151926]/80 backdrop-blur-md"
        >
          <div>
            <Logo size="md" />
            <p className="text-xs uppercase tracking-wider text-muted-foreground font-semibold mt-3">
              Briefing de Criação
            </p>
            <h2 className="text-xl font-bold text-[#F2F4FA] mt-1">
              Etapa {currentStepIndex + 1} de {activeSteps.length}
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
                  <span className="truncate">{step.title}</span>
                </div>
              )
            })}
          </div>
        </aside>

        {/* Coluna Direita: Pergunta Atual */}
        <div className="w-full lg:col-span-8 max-w-[640px] mx-auto flex flex-col justify-between min-h-[520px]">
          <div key={activeStep.key} className={animationClass}>
            {/* ETAPA 1: TIPO DE SITE */}
            {activeStep.key === 'tipo' && (
              <div className="space-y-6">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-primary">
                    Etapa 1 de {activeSteps.length}
                  </span>
                  <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#F2F4FA] tracking-tight mt-1">
                    Qual o tipo de site que você precisa?
                  </h1>
                  <p className="text-sm sm:text-base text-muted-foreground mt-2">
                    Escolha a opção que melhor descreve o seu projeto. As etapas seguintes vão se
                    adaptar a essa escolha.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
                  {TIPOS_SITE.map((item) => {
                    const isSelected = data.tipo === item.label
                    const Icon = item.icon
                    return (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => {
                          updateData({ tipo: item.label })
                          if (item.label !== 'Outro') {
                            triggerAutoAdvance()
                          }
                        }}
                        className={`p-4 rounded-2xl border text-left transition-all flex flex-col justify-between min-h-[110px] relative ${
                          isSelected
                            ? 'border-primary bg-[#1C2133] ring-2 ring-primary/40 shadow-glow'
                            : 'border-[#2A3047] bg-[#151926] hover:border-primary/50 hover:bg-[#1C2133]/80'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div
                            className={`p-2 rounded-xl ${
                              isSelected ? 'bg-primary text-[#06251F]' : 'bg-[#1C2133] text-primary'
                            }`}
                          >
                            <Icon className="size-5" />
                          </div>
                          {isSelected && (
                            <span className="size-5 rounded-full bg-primary text-[#06251F] flex items-center justify-center animate-chip-pop">
                              <Check className="size-3.5 stroke-[3]" />
                            </span>
                          )}
                        </div>
                        <div className="mt-3">
                          <p className="font-bold text-base text-[#F2F4FA]">{item.label}</p>
                          <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                            {item.desc}
                          </p>
                        </div>
                      </button>
                    )
                  })}
                </div>

                {data.tipo === 'Outro' && (
                  <div className="p-4 rounded-2xl border border-primary/40 bg-[#1C2133] space-y-2 animate-fade-rise">
                    <Label htmlFor={outroTipoId} className="text-sm font-semibold text-[#F2F4FA]">
                      Descreva brevemente o que você precisa <span className="text-primary">*</span>
                    </Label>
                    <Input
                      id={outroTipoId}
                      value={data.outroTipo}
                      onChange={(e) => updateData({ outroTipo: e.target.value })}
                      placeholder="Ex: Plataforma para reserva de salas e agendamentos..."
                      className="bg-[#151926] border-[#2A3047] text-[#F2F4FA] focus-visible:ring-primary h-12"
                      autoFocus
                    />
                  </div>
                )}
              </div>
            )}

            {/* ETAPA CONDICIONAL: LOJA VIRTUAL */}
            {activeStep.key === 'condicional_loja' && (
              <div className="space-y-8">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-primary">
                    Detalhes da Loja
                  </span>
                  <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#F2F4FA] tracking-tight mt-1">
                    Sobre a sua Loja Virtual
                  </h1>
                  <p className="text-sm sm:text-base text-muted-foreground mt-2">
                    Essas informações nos ajudam a dimensionar a melhor plataforma de e-commerce
                    para você.
                  </p>
                </div>

                {/* Quantidade de produtos */}
                <div className="space-y-3">
                  <p className="text-sm font-bold text-[#F2F4FA] uppercase tracking-wide">
                    1. Quantidade estimada de produtos
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {['Até 20', '20 a 100', '100 a 500', 'Mais de 500'].map((qty) => {
                      const isSelected = data.produtosFaixa === qty
                      return (
                        <button
                          key={qty}
                          type="button"
                          onClick={() => updateData({ produtosFaixa: qty })}
                          className={`min-h-[48px] px-3.5 py-2.5 rounded-full border text-xs sm:text-sm font-bold transition-all text-center ${
                            isSelected
                              ? 'bg-primary text-[#06251F] border-primary shadow-glow animate-chip-pop'
                              : 'bg-[#151926] text-[#F2F4FA] border-[#2A3047] hover:border-primary/50'
                          }`}
                        >
                          {qty}
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Meios de pagamento */}
                <div className="space-y-3">
                  <p className="text-sm font-bold text-[#F2F4FA] uppercase tracking-wide">
                    2. Meios de pagamento desejados{' '}
                    <span className="text-xs font-normal text-muted-foreground lowercase">
                      (multi-seleção)
                    </span>
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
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
                          className={`min-h-[48px] px-3 py-2.5 rounded-full border text-xs sm:text-sm font-semibold transition-all text-center flex items-center justify-center gap-1.5 ${
                            isSelected
                              ? 'bg-primary text-[#06251F] border-primary shadow-glow animate-chip-pop'
                              : 'bg-[#151926] text-[#F2F4FA] border-[#2A3047] hover:border-primary/50'
                          }`}
                        >
                          {isSelected && <Check className="size-3.5 stroke-[3]" />}
                          <span>{meio}</span>
                        </button>
                      )
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* ETAPA CONDICIONAL: CARDÁPIO DIGITAL */}
            {activeStep.key === 'condicional_cardapio' && (
              <div className="space-y-8">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-primary">
                    Detalhes do Cardápio
                  </span>
                  <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#F2F4FA] tracking-tight mt-1">
                    Sobre o seu Cardápio Digital
                  </h1>
                  <p className="text-sm sm:text-base text-muted-foreground mt-2">
                    Configure os tipos de pratos e a forma como você atende seus clientes.
                  </p>
                </div>

                {/* Categorias do cardápio */}
                <div className="space-y-3">
                  <p className="text-sm font-bold text-[#F2F4FA] uppercase tracking-wide">
                    1. Categorias do cardápio{' '}
                    <span className="text-xs font-normal text-muted-foreground lowercase">
                      (multi-seleção)
                    </span>
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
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
                          className={`min-h-[48px] px-3 py-2.5 rounded-full border text-xs sm:text-sm font-semibold transition-all text-center flex items-center justify-center gap-1.5 ${
                            isSelected
                              ? 'bg-primary text-[#06251F] border-primary shadow-glow animate-chip-pop'
                              : 'bg-[#151926] text-[#F2F4FA] border-[#2A3047] hover:border-primary/50'
                          }`}
                        >
                          {isSelected && <Check className="size-3.5 stroke-[3]" />}
                          <span>{cat}</span>
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Delivery */}
                <div className="space-y-4 pt-2 border-t border-[#2A3047]/60">
                  <p className="text-sm font-bold text-[#F2F4FA] uppercase tracking-wide">
                    2. Você quer receber pedidos para entrega?
                  </p>
                  <div className="grid grid-cols-2 gap-3 max-w-[320px]">
                    {['Sim', 'Não'].map((opt) => {
                      const isSelected = data.delivery === opt
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => updateData({ delivery: opt })}
                          className={`min-h-[48px] px-4 py-2.5 rounded-full border text-sm font-bold transition-all text-center ${
                            isSelected
                              ? 'bg-primary text-[#06251F] border-primary shadow-glow animate-chip-pop'
                              : 'bg-[#151926] text-[#F2F4FA] border-[#2A3047] hover:border-primary/50'
                          }`}
                        >
                          {opt}
                        </button>
                      )
                    })}
                  </div>

                  {data.delivery === 'Sim' && (
                    <div className="space-y-3 pt-3 animate-fade-rise">
                      <p className="text-xs font-bold text-muted-foreground uppercase tracking-wide">
                        Como o cliente pede? (multi-seleção)
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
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
                              className={`min-h-[48px] px-3 py-2 rounded-full border text-xs sm:text-sm font-semibold transition-all flex items-center justify-center gap-1.5 ${
                                isSelected
                                  ? 'bg-primary text-[#06251F] border-primary shadow-glow'
                                  : 'bg-[#151926] text-[#F2F4FA] border-[#2A3047] hover:border-primary/50'
                              }`}
                            >
                              {isSelected && <Check className="size-3.5 stroke-[3]" />}
                              <span>{canal}</span>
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
              <div className="space-y-8">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-primary">
                    Identidade
                  </span>
                  <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#F2F4FA] tracking-tight mt-1">
                    Qual o seu ramo e o nome do seu negócio?
                  </h1>
                  <p className="text-sm sm:text-base text-muted-foreground mt-2">
                    Conte-nos sobre a sua marca para alinharmos o design ao seu setor.
                  </p>
                </div>

                {/* Nome do negócio */}
                <div className="space-y-2">
                  <Label
                    htmlFor={negocioId}
                    className="text-sm font-bold text-[#F2F4FA] uppercase tracking-wide"
                  >
                    Nome do negócio <span className="text-primary">*</span>
                  </Label>
                  <Input
                    id={negocioId}
                    value={data.negocio}
                    onChange={(e) => updateData({ negocio: e.target.value })}
                    placeholder="Ex: Studio Vetor, Doceria Bonbon..."
                    className="bg-[#151926] border-[#2A3047] text-[#F2F4FA] focus-visible:ring-primary h-12 text-base"
                    autoFocus
                  />
                </div>

                {/* Ramo */}
                <div className="space-y-3">
                  <p className="text-sm font-bold text-[#F2F4FA] uppercase tracking-wide">
                    Ramo de atuação <span className="text-primary">*</span>
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {RAMOS_NEGOCIO.map((ramo) => {
                      const isSelected = data.ramo === ramo
                      return (
                        <button
                          key={ramo}
                          type="button"
                          onClick={() => updateData({ ramo })}
                          className={`min-h-[48px] px-3 py-2.5 rounded-full border text-xs sm:text-sm font-semibold transition-all text-center ${
                            isSelected
                              ? 'bg-primary text-[#06251F] border-primary shadow-glow animate-chip-pop'
                              : 'bg-[#151926] text-[#F2F4FA] border-[#2A3047] hover:border-primary/50'
                          }`}
                        >
                          {ramo}
                        </button>
                      )
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* ETAPA: OBJETIVO PRINCIPAL */}
            {activeStep.key === 'objetivo' && (
              <div className="space-y-6">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-primary">
                    Objetivo
                  </span>
                  <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#F2F4FA] tracking-tight mt-1">
                    Qual o objetivo principal do site?
                  </h1>
                  <p className="text-sm sm:text-base text-muted-foreground mt-2">
                    Todo site bem sucedido é construído em torno de uma meta clara.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
                  {OBJETIVOS.map((obj) => {
                    const isSelected = data.objetivo === obj
                    return (
                      <button
                        key={obj}
                        type="button"
                        onClick={() => {
                          updateData({ objetivo: obj })
                          triggerAutoAdvance()
                        }}
                        className={`p-4 rounded-2xl border text-left transition-all flex items-center justify-between min-h-[72px] ${
                          isSelected
                            ? 'border-primary bg-[#1C2133] ring-2 ring-primary/40 shadow-glow'
                            : 'border-[#2A3047] bg-[#151926] hover:border-primary/50 hover:bg-[#1C2133]/80'
                        }`}
                      >
                        <span className="font-bold text-base text-[#F2F4FA] pr-2">{obj}</span>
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
              <div className="space-y-6">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-primary">
                    Estrutura
                  </span>
                  <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#F2F4FA] tracking-tight mt-1">
                    Quais seções você gostaria no site?
                  </h1>
                  <p className="text-sm sm:text-base text-muted-foreground mt-2">
                    Selecione todas as seções que você considera importantes para a sua página.
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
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
                        className={`min-h-[52px] px-4 py-3 rounded-full border text-xs sm:text-sm font-semibold transition-all text-center flex items-center justify-center gap-2 ${
                          isSelected
                            ? 'bg-primary text-[#06251F] border-primary shadow-glow animate-chip-pop'
                            : 'bg-[#151926] text-[#F2F4FA] border-[#2A3047] hover:border-primary/50'
                        }`}
                      >
                        {isSelected && <Check className="size-4 stroke-[3]" />}
                        <span>{secao}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            {/* ETAPA: ESTILO VISUAL E PALETA */}
            {activeStep.key === 'estilo_paleta' && (
              <div className="space-y-8">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-primary">
                    Design
                  </span>
                  <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#F2F4FA] tracking-tight mt-1">
                    Estilo visual e paleta de cores
                  </h1>
                  <p className="text-sm sm:text-base text-muted-foreground mt-2">
                    Escolha a atmosfera que mais combina com a sua marca.
                  </p>
                </div>

                {/* Estilo */}
                <div className="space-y-3">
                  <p className="text-sm font-bold text-[#F2F4FA] uppercase tracking-wide">
                    1. Estilo do layout
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {ESTILOS_VISUAIS.map((item) => {
                      const isSelected = data.estilo === item.title
                      return (
                        <button
                          key={item.title}
                          type="button"
                          onClick={() => updateData({ estilo: item.title })}
                          className={`p-3.5 rounded-2xl border text-left transition-all flex flex-col justify-between ${
                            isSelected
                              ? 'border-primary bg-[#1C2133] ring-2 ring-primary/40 shadow-glow'
                              : 'border-[#2A3047] bg-[#151926] hover:border-primary/50'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <span className="font-bold text-sm text-[#F2F4FA]">{item.title}</span>
                            {isSelected && (
                              <span className="size-5 rounded-full bg-primary text-[#06251F] flex items-center justify-center shrink-0">
                                <Check className="size-3.5 stroke-[3]" />
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground mb-3">{item.desc}</p>
                          <div className={`h-2.5 w-full rounded-full border ${item.preview}`} />
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Paleta */}
                <div className="space-y-3 pt-2 border-t border-[#2A3047]/60">
                  <p className="text-sm font-bold text-[#F2F4FA] uppercase tracking-wide">
                    2. Paleta de cores sugerida
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {PALETAS_CORES.map((paleta) => {
                      const isSelected = data.paleta === paleta.name
                      return (
                        <button
                          key={paleta.name}
                          type="button"
                          onClick={() => updateData({ paleta: paleta.name })}
                          className={`p-3.5 rounded-2xl border transition-all flex items-center justify-between ${
                            isSelected
                              ? 'border-primary bg-[#1C2133] ring-2 ring-primary/40 shadow-glow'
                              : 'border-[#2A3047] bg-[#151926] hover:border-primary/50'
                          }`}
                        >
                          <div className="text-left">
                            <p className="font-bold text-sm text-[#F2F4FA]">{paleta.name}</p>
                            <div className="flex items-center gap-1.5 mt-2">
                              {paleta.colors.map((c, idx) => (
                                <span
                                  key={idx}
                                  className="size-4 rounded-full border border-black/20"
                                  style={{ backgroundColor: c }}
                                />
                              ))}
                            </div>
                          </div>
                          {isSelected && (
                            <span className="size-5 rounded-full bg-primary text-[#06251F] flex items-center justify-center shrink-0">
                              <Check className="size-3.5 stroke-[3]" />
                            </span>
                          )}
                        </button>
                      )
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* ETAPA: CONTEÚDO QUE JÁ POSSUI */}
            {activeStep.key === 'conteudo' && (
              <div className="space-y-6">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-primary">
                    Material
                  </span>
                  <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#F2F4FA] tracking-tight mt-1">
                    O que você já possui para o site?
                  </h1>
                  <p className="text-sm sm:text-base text-muted-foreground mt-2">
                    Não se preocupe se ainda não tiver tudo pronto. Nós também podemos ajudar com
                    logos e textos!
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  {CONTEUDO_OPCOES.map((item) => {
                    const isSelected = data.conteudo.includes(item)
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => toggleConteudo(item)}
                        className={`min-h-[56px] px-4 py-3 rounded-2xl border text-left font-semibold text-sm transition-all flex items-center justify-between ${
                          isSelected
                            ? 'bg-primary text-[#06251F] border-primary shadow-glow animate-chip-pop'
                            : 'bg-[#151926] text-[#F2F4FA] border-[#2A3047] hover:border-primary/50'
                        }`}
                      >
                        <span>{item}</span>
                        {isSelected && <Check className="size-4 stroke-[3]" />}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            {/* ETAPA: FUNCIONALIDADES EXTRAS */}
            {activeStep.key === 'extras' && (
              <div className="space-y-6">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-primary">
                    Recursos
                  </span>
                  <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#F2F4FA] tracking-tight mt-1">
                    Funcionalidades extras desejadas
                  </h1>
                  <p className="text-sm sm:text-base text-muted-foreground mt-2">
                    Selecione as integrações que gostaria de incluir. Você pode continuar mesmo sem
                    marcar nenhuma.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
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
                        className={`min-h-[56px] px-4 py-3 rounded-2xl border text-left font-semibold text-sm transition-all flex items-center justify-between ${
                          isSelected
                            ? 'bg-primary text-[#06251F] border-primary shadow-glow animate-chip-pop'
                            : 'bg-[#151926] text-[#F2F4FA] border-[#2A3047] hover:border-primary/50'
                        }`}
                      >
                        <span>{extra}</span>
                        {isSelected && <Check className="size-4 stroke-[3]" />}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            {/* ETAPA: PRAZO DESEJADO */}
            {activeStep.key === 'prazo' && (
              <div className="space-y-6">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-primary">
                    Cronograma
                  </span>
                  <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#F2F4FA] tracking-tight mt-1">
                    Qual o prazo desejado para lançamento?
                  </h1>
                  <p className="text-sm sm:text-base text-muted-foreground mt-2">
                    Informe a urgência do seu projeto para organizarmos nosso calendário.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  {PRAZOS.map((prazo) => {
                    const isSelected = data.prazo === prazo
                    return (
                      <button
                        key={prazo}
                        type="button"
                        onClick={() => {
                          updateData({ prazo })
                          triggerAutoAdvance()
                        }}
                        className={`min-h-[56px] px-4 py-3 rounded-2xl border text-left font-semibold text-sm transition-all flex items-center justify-between ${
                          isSelected
                            ? 'bg-primary text-[#06251F] border-primary shadow-glow animate-chip-pop'
                            : 'bg-[#151926] text-[#F2F4FA] border-[#2A3047] hover:border-primary/50'
                        }`}
                      >
                        <span>{prazo}</span>
                        {isSelected && <Check className="size-4 stroke-[3]" />}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            {/* ETAPA: FAIXA DE INVESTIMENTO */}
            {activeStep.key === 'investimento' && (
              <div className="space-y-6">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-primary">
                    Orçamento
                  </span>
                  <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#F2F4FA] tracking-tight mt-1">
                    Qual a faixa de investimento prevista?
                  </h1>
                  <p className="text-sm sm:text-base text-muted-foreground mt-2">
                    Isso nos permite sugerir a solução mais eficiente dentro da sua expectativa.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  {FAIXAS_INVESTIMENTO.map((faixa) => {
                    const isSelected = data.investimento === faixa
                    return (
                      <button
                        key={faixa}
                        type="button"
                        onClick={() => {
                          updateData({ investimento: faixa })
                          triggerAutoAdvance()
                        }}
                        className={`min-h-[56px] px-4 py-3 rounded-2xl border text-left font-semibold text-sm transition-all flex items-center justify-between ${
                          isSelected
                            ? 'bg-primary text-[#06251F] border-primary shadow-glow animate-chip-pop'
                            : 'bg-[#151926] text-[#F2F4FA] border-[#2A3047] hover:border-primary/50'
                        }`}
                      >
                        <span>{faixa}</span>
                        {isSelected && <Check className="size-4 stroke-[3]" />}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            {/* ETAPA: NOME E WHATSAPP DO CLIENTE */}
            {activeStep.key === 'contato' && (
              <div className="space-y-6">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-primary">
                    Contato
                  </span>
                  <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#F2F4FA] tracking-tight mt-1">
                    Quem vai receber a proposta?
                  </h1>
                  <p className="text-sm sm:text-base text-muted-foreground mt-2">
                    Seus dados serão usados exclusivamente para enviarmos o orçamento sob medida.
                  </p>
                </div>

                <div className="space-y-5 pt-2">
                  {/* Nome */}
                  <div className="space-y-1.5">
                    <Label htmlFor={nomeClienteId} className="text-sm font-semibold text-[#F2F4FA]">
                      Seu nome completo <span className="text-primary">*</span>
                    </Label>
                    <Input
                      id={nomeClienteId}
                      value={data.nome}
                      onChange={(e) => updateData({ nome: e.target.value })}
                      onBlur={() => handleContactBlur('nome')}
                      placeholder="Ex: Ana Silva"
                      autoComplete="name"
                      aria-invalid={!!(contactTouched.nome && contactErrors.nome)}
                      className="bg-[#151926] border-[#2A3047] text-[#F2F4FA] focus-visible:ring-primary h-12 text-base"
                    />
                    {contactTouched.nome && contactErrors.nome && (
                      <p className="text-xs text-destructive font-medium mt-1">
                        {contactErrors.nome}
                      </p>
                    )}
                  </div>

                  {/* WhatsApp */}
                  <div className="space-y-1.5">
                    <Label
                      htmlFor={whatsappClienteId}
                      className="text-sm font-semibold text-[#F2F4FA]"
                    >
                      Seu WhatsApp <span className="text-primary">*</span>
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
                      className="bg-[#151926] border-[#2A3047] text-[#F2F4FA] focus-visible:ring-primary h-12 text-base"
                    />
                    {contactTouched.whatsapp && contactErrors.whatsapp && (
                      <p className="text-xs text-destructive font-medium mt-1">
                        {contactErrors.whatsapp}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* ETAPA: RESUMO (REVISÃO EDITÁVEL E ENVIO WHATSAPP) */}
            {activeStep.key === 'resumo' && (
              <div className="space-y-6">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-primary">
                    Revisão
                  </span>
                  <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#F2F4FA] tracking-tight mt-1">
                    Confira o resumo do seu briefing
                  </h1>
                  <p className="text-sm sm:text-base text-muted-foreground mt-2">
                    Revise as informações antes de enviar. Você pode editar qualquer bloco com um
                    clique.
                  </p>
                </div>

                <div className="space-y-3 pt-2">
                  {/* Bloco 1: Tipo */}
                  <div className="p-4 rounded-2xl border border-[#2A3047] bg-[#151926] flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        Tipo de site
                      </p>
                      <p className="text-base font-bold text-[#F2F4FA] mt-1">{data.tipo}</p>
                      {data.tipo === 'Outro' && data.outroTipo && (
                        <p className="text-xs text-muted-foreground mt-1">{data.outroTipo}</p>
                      )}
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => goToStepKey('tipo', true)}
                      aria-label="Editar tipo de site"
                      className="text-primary hover:bg-[#1C2133] hover:text-primary rounded-lg text-xs"
                    >
                      <Pencil className="size-3.5 mr-1" />
                      Editar
                    </Button>
                  </div>

                  {/* Bloco Loja Virtual se aplicável */}
                  {data.tipo === 'Loja virtual' && (
                    <div className="p-4 rounded-2xl border border-[#2A3047] bg-[#151926] flex items-start justify-between gap-4">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                          Produtos e Pagamentos
                        </p>
                        <p className="text-sm font-semibold text-[#F2F4FA] mt-1">
                          Produtos:{' '}
                          <span className="font-normal text-muted-foreground">
                            {data.produtosFaixa || 'Não informado'}
                          </span>
                        </p>
                        <p className="text-sm font-semibold text-[#F2F4FA] mt-1">
                          Pagamentos:{' '}
                          <span className="font-normal text-muted-foreground">
                            {data.meiosPagamento?.join(', ') || 'Nenhum'}
                          </span>
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => goToStepKey('condicional_loja', true)}
                        aria-label="Editar produtos e pagamentos da loja"
                        className="text-primary hover:bg-[#1C2133] hover:text-primary rounded-lg text-xs"
                      >
                        <Pencil className="size-3.5 mr-1" />
                        Editar
                      </Button>
                    </div>
                  )}

                  {/* Bloco Cardápio Digital se aplicável */}
                  {data.tipo === 'Cardápio digital' && (
                    <div className="p-4 rounded-2xl border border-[#2A3047] bg-[#151926] flex items-start justify-between gap-4">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                          Cardápio e Delivery
                        </p>
                        <p className="text-sm font-semibold text-[#F2F4FA] mt-1">
                          Categorias:{' '}
                          <span className="font-normal text-muted-foreground">
                            {data.categoriasCardapio?.join(', ') || 'Nenhuma'}
                          </span>
                        </p>
                        <p className="text-sm font-semibold text-[#F2F4FA] mt-1">
                          Delivery:{' '}
                          <span className="font-normal text-muted-foreground">
                            {data.delivery}{' '}
                            {data.entrega?.length ? `(${data.entrega.join(', ')})` : ''}
                          </span>
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => goToStepKey('condicional_cardapio', true)}
                        aria-label="Editar cardápio e delivery"
                        className="text-primary hover:bg-[#1C2133] hover:text-primary rounded-lg text-xs"
                      >
                        <Pencil className="size-3.5 mr-1" />
                        Editar
                      </Button>
                    </div>
                  )}

                  {/* Bloco Ramo e Negócio */}
                  <div className="p-4 rounded-2xl border border-[#2A3047] bg-[#151926] flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        Negócio e Ramo
                      </p>
                      <p className="text-base font-bold text-[#F2F4FA] mt-1">{data.negocio}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{data.ramo}</p>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => goToStepKey('ramo_negocio', true)}
                      aria-label="Editar negócio e ramo"
                      className="text-primary hover:bg-[#1C2133] hover:text-primary rounded-lg text-xs"
                    >
                      <Pencil className="size-3.5 mr-1" />
                      Editar
                    </Button>
                  </div>

                  {/* Bloco Objetivo */}
                  <div className="p-4 rounded-2xl border border-[#2A3047] bg-[#151926] flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        Objetivo Principal
                      </p>
                      <p className="text-sm font-semibold text-[#F2F4FA] mt-1">{data.objetivo}</p>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => goToStepKey('objetivo', true)}
                      aria-label="Editar objetivo principal"
                      className="text-primary hover:bg-[#1C2133] hover:text-primary rounded-lg text-xs"
                    >
                      <Pencil className="size-3.5 mr-1" />
                      Editar
                    </Button>
                  </div>

                  {/* Bloco Seções */}
                  <div className="p-4 rounded-2xl border border-[#2A3047] bg-[#151926] flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        Seções desejadas
                      </p>
                      <p className="text-sm font-semibold text-[#F2F4FA] mt-1">
                        {data.secoes?.join(', ') || 'Não informado'}
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => goToStepKey('secoes', true)}
                      aria-label="Editar seções desejadas"
                      className="text-primary hover:bg-[#1C2133] hover:text-primary rounded-lg text-xs"
                    >
                      <Pencil className="size-3.5 mr-1" />
                      Editar
                    </Button>
                  </div>

                  {/* Bloco Estilo e Cores */}
                  <div className="p-4 rounded-2xl border border-[#2A3047] bg-[#151926] flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        Estilo e Cores
                      </p>
                      <p className="text-sm font-semibold text-[#F2F4FA] mt-1">
                        {data.estilo} ·{' '}
                        <span className="text-primary font-normal">{data.paleta}</span>
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => goToStepKey('estilo_paleta', true)}
                      aria-label="Editar estilo e cores"
                      className="text-primary hover:bg-[#1C2133] hover:text-primary rounded-lg text-xs"
                    >
                      <Pencil className="size-3.5 mr-1" />
                      Editar
                    </Button>
                  </div>

                  {/* Bloco Conteúdo e Extras */}
                  <div className="p-4 rounded-2xl border border-[#2A3047] bg-[#151926] flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        Conteúdo & Extras
                      </p>
                      <p className="text-xs text-[#F2F4FA] mt-1">
                        <strong className="text-muted-foreground">Já possui:</strong>{' '}
                        {data.conteudo?.join(', ') || 'Nenhum'}
                      </p>
                      <p className="text-xs text-[#F2F4FA] mt-1">
                        <strong className="text-muted-foreground">Extras:</strong>{' '}
                        {data.extras?.length ? data.extras.join(', ') : 'Nenhuma'}
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => goToStepKey('conteudo', true)}
                      aria-label="Editar conteúdo que já possui"
                      className="text-primary hover:bg-[#1C2133] hover:text-primary rounded-lg text-xs"
                    >
                      <Pencil className="size-3.5 mr-1" />
                      Editar
                    </Button>
                  </div>

                  {/* Bloco Prazo e Investimento */}
                  <div className="p-4 rounded-2xl border border-[#2A3047] bg-[#151926] flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        Prazo e Investimento
                      </p>
                      <p className="text-sm font-semibold text-[#F2F4FA] mt-1">
                        Prazo:{' '}
                        <span className="font-normal text-muted-foreground">{data.prazo}</span> ·
                        Orçamento:{' '}
                        <span className="font-normal text-muted-foreground">
                          {data.investimento}
                        </span>
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => goToStepKey('prazo', true)}
                      aria-label="Editar prazo e investimento"
                      className="text-primary hover:bg-[#1C2133] hover:text-primary rounded-lg text-xs"
                    >
                      <Pencil className="size-3.5 mr-1" />
                      Editar
                    </Button>
                  </div>

                  {/* Bloco Contato */}
                  <div className="p-4 rounded-2xl border border-[#2A3047] bg-[#151926] flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        Seus Dados de Contato
                      </p>
                      <p className="text-base font-bold text-[#F2F4FA] mt-1">{data.nome}</p>
                      <p className="text-xs text-primary font-medium mt-0.5">{data.whatsapp}</p>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => goToStepKey('contato', true)}
                      aria-label="Editar dados de contato"
                      className="text-primary hover:bg-[#1C2133] hover:text-primary rounded-lg text-xs"
                    >
                      <Pencil className="size-3.5 mr-1" />
                      Editar
                    </Button>
                  </div>
                </div>

                {/* Botão gigante verde do WhatsApp */}
                <div className="pt-4">
                  <Button
                    type="button"
                    onClick={handleSendWhatsApp}
                    disabled={isSubmitting}
                    className="w-full h-16 rounded-2xl bg-whatsapp hover:bg-[#1FAF52] text-[#06281A] font-extrabold text-lg shadow-whatsapp transition-all active:scale-[0.99] border-0 flex items-center justify-center gap-3"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="size-6 animate-spin" />
                        <span>Enviando...</span>
                      </>
                    ) : (
                      <>
                        <Send className="size-6" />
                        <span>Enviar pelo WhatsApp</span>
                      </>
                    )}
                  </Button>
                  <p className="text-xs text-center text-muted-foreground mt-2.5">
                    O WhatsApp abrirá com a mensagem pré-formatada para o número (51) 99227-6199
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Navegação Inferior (Voltar e Continuar) - Presente em todas as etapas exceto Resumo */}
          {activeStep.key !== 'resumo' && (
            <div className="flex items-center justify-between gap-4 pt-8 mt-6 border-t border-[#2A3047]/60">
              <Button
                type="button"
                variant="ghost"
                onClick={goBack}
                disabled={currentStepIndex === 0}
                className={`h-12 px-4 rounded-xl text-sm font-semibold ${
                  currentStepIndex === 0
                    ? 'opacity-0 pointer-events-none'
                    : 'text-muted-foreground hover:text-[#F2F4FA] hover:bg-[#1C2133]'
                }`}
              >
                <ArrowLeft className="size-4 mr-2" />
                Voltar
              </Button>

              <Button
                type="button"
                onClick={handleNextClick}
                disabled={!isStepValid()}
                className="h-14 px-8 rounded-2xl bg-primary text-[#06251F] hover:bg-[#14B8A6] font-bold text-base shadow-glow disabled:opacity-40 disabled:cursor-not-allowed transition-all w-full sm:w-auto ml-auto"
              >
                <span>{returnToSummary ? 'Voltar ao Resumo' : 'Continuar'}</span>
                <ArrowRight className="size-4 ml-2" />
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
