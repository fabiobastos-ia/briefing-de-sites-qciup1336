import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { isLocale } from '@/lib/i18n'

export interface BriefingData {
  tipo: string
  outroTipo: string
  // Loja virtual
  produtosFaixa: string
  meiosPagamento: string[]
  // Cardápio digital
  categoriasCardapio: string[]
  delivery: string
  entrega: string[]
  // Comum
  ramo: string
  negocio: string
  objetivo: string
  secoes: string[]
  estilo: string
  paleta: string
  conteudo: string[]
  extras: string[]
  prazo: string
  investimento: string
  nome: string
  whatsapp: string
  // Comercial: mercado, pacote, e-mail, manutenção e recomendação da IA
  // Idioma da interface: escolha explícita do visitante (pt-BR | en | es), independente do mercado.
  // Inicialização na HOME: quando o visitante ainda não escolheu, o padrão é 'en'.
  idioma: string
  mercado: string
  pacoteEscolhido: string
  investimentoLivre: string
  email: string
  interesseManutencao: string
  recomendacao: Recomendacao | null
  // Imagens de referência: apenas metadados (nomes dos arquivos e quantidade)
  // para retomada de progresso — os arquivos em si ficam só na coleção.
  referenciasMeta: { nomes: string[]; quantidade: number }
}

export interface Recomendacao {
  pacote: string
  justificativa: string
  casoEspecial: boolean
}

// Campos que mudam a recomendação da IA: ao alterá-los, a recomendação é descartada.
const CAMPOS_RECOMENDACAO: (keyof BriefingData)[] = [
  'mercado',
  'tipo',
  'outroTipo',
  'produtosFaixa',
  'extras',
  'secoes',
  'objetivo',
  'estilo',
  'pacoteEscolhido',
]

export const INITIAL_BRIEFING_DATA: BriefingData = {
  tipo: '',
  outroTipo: '',
  produtosFaixa: '',
  meiosPagamento: [],
  categoriasCardapio: [],
  delivery: '',
  entrega: [],
  ramo: '',
  negocio: '',
  objetivo: '',
  secoes: [],
  estilo: '',
  paleta: '',
  conteudo: [],
  extras: [],
  prazo: '',
  investimento: '',
  nome: '',
  whatsapp: '',
  idioma: '',
  mercado: '',
  pacoteEscolhido: '',
  investimentoLivre: '',
  email: '',
  interesseManutencao: '',
  recomendacao: null,
  referenciasMeta: { nomes: [], quantidade: 0 },
}

export type StepKey =
  | 'mercado'
  | 'tipo'
  | 'condicional_loja'
  | 'condicional_cardapio'
  | 'ramo_negocio'
  | 'objetivo'
  | 'secoes'
  | 'estilo_paleta'
  | 'conteudo'
  | 'extras'
  | 'prazo'
  | 'pacotes'
  | 'contato'
  | 'referencias'
  | 'resumo'

export interface StepMeta {
  key: StepKey
  title: string
  shortLabel: string
}

interface BriefingContextType {
  data: BriefingData
  updateData: (fields: Partial<BriefingData>) => void
  currentStepIndex: number
  setCurrentStepIndex: (index: number) => void
  activeSteps: StepMeta[]
  activeStep: StepMeta
  direction: 'forward' | 'back'
  setDirection: (d: 'forward' | 'back') => void
  returnToSummary: boolean
  setReturnToSummary: (val: boolean) => void
  enviado: boolean
  setEnviado: (val: boolean) => void
  goNext: () => void
  goBack: () => void
  goToStepKey: (key: StepKey, returnSummary?: boolean) => void
  resetBriefing: () => void
  progressPercentage: number
  referenciasArquivos: File[]
  setReferenciasArquivos: (arquivos: File[]) => void
}

const STORAGE_KEY = 'briefing-respostas'
const STEP_STORAGE_KEY = 'briefing-etapa'
const ENVIADO_STORAGE_KEY = 'briefing-enviado'

const BriefingContext = createContext<BriefingContextType | null>(null)

export function BriefingProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<BriefingData>(() => {
    try {
      const stored = sessionStorage.getItem(STORAGE_KEY)
      if (stored) {
        const parsed = JSON.parse(stored)
        // Migra sessões antigas salvas sem idioma para o mesmo padrão da home ('en');
        // nunca deriva do mercado.
        if (!isLocale(parsed?.idioma)) parsed.idioma = 'en'
        return { ...INITIAL_BRIEFING_DATA, ...parsed }
      }
    } catch {
      /* intentionally ignored */
    }
    return { ...INITIAL_BRIEFING_DATA, idioma: 'en' }
  })

  const [currentStepIndex, setCurrentStepIndex] = useState<number>(() => {
    try {
      const stored = sessionStorage.getItem(STEP_STORAGE_KEY)
      if (stored) {
        return parseInt(stored, 10) || 0
      }
    } catch {
      /* intentionally ignored */
    }
    return 0
  })

  const [returnToSummary, setReturnToSummary] = useState(false)
  // Arquivos de referência: ficam só em memória (File não cabe em sessionStorage).
  const [referenciasArquivos, setReferenciasArquivosState] = useState<File[]>([])

  // Guarda os arquivos e espelha só os metadados (nomes e quantidade) em data.
  const setReferenciasArquivos = (arquivos: File[]) => {
    setReferenciasArquivosState(arquivos)
    setData((prev) => ({
      ...prev,
      referenciasMeta: { nomes: arquivos.map((a) => a.name), quantidade: arquivos.length },
    }))
  }
  const [direction, setDirection] = useState<'forward' | 'back'>('forward')
  const [enviado, setEnviadoState] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(ENVIADO_STORAGE_KEY) === 'true'
    } catch {
      /* intentionally ignored */
    }
    return false
  })

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    } catch {
      /* intentionally ignored */
    }
  }, [data])

  useEffect(() => {
    try {
      sessionStorage.setItem(STEP_STORAGE_KEY, currentStepIndex.toString())
    } catch {
      /* intentionally ignored */
    }
  }, [currentStepIndex])

  const setEnviado = (val: boolean) => {
    setEnviadoState(val)
    try {
      sessionStorage.setItem(ENVIADO_STORAGE_KEY, val ? 'true' : 'false')
    } catch {
      /* intentionally ignored */
    }
  }

  // Lista dinâmica de etapas ativas conforme o tipo de site
  const getActiveSteps = (currentData: BriefingData): StepMeta[] => {
    const steps: StepMeta[] = [
      { key: 'mercado', title: 'Mercado', shortLabel: 'Mercado' },
      { key: 'tipo', title: 'Tipo de site', shortLabel: 'Tipo' },
    ]

    if (currentData.tipo === 'Loja virtual') {
      steps.push({
        key: 'condicional_loja',
        title: 'Produtos e pagamentos',
        shortLabel: 'Loja',
      })
    } else if (currentData.tipo === 'Cardápio digital') {
      steps.push({
        key: 'condicional_cardapio',
        title: 'Cardápio e delivery',
        shortLabel: 'Cardápio',
      })
    }

    steps.push(
      { key: 'ramo_negocio', title: 'Ramo e nome do negócio', shortLabel: 'Negócio' },
      { key: 'objetivo', title: 'Objetivo principal', shortLabel: 'Objetivo' },
      { key: 'secoes', title: 'Seções desejadas', shortLabel: 'Seções' },
      { key: 'estilo_paleta', title: 'Estilo visual e cores', shortLabel: 'Estilo' },
      { key: 'conteudo', title: 'Conteúdo que já possui', shortLabel: 'Conteúdo' },
      { key: 'extras', title: 'Funcionalidades extras', shortLabel: 'Extras' },
      { key: 'prazo', title: 'Prazo desejado', shortLabel: 'Prazo' },
      { key: 'pacotes', title: 'Pacotes', shortLabel: 'Pacotes' },
      { key: 'contato', title: 'Seus dados de contato', shortLabel: 'Contato' },
      {
        key: 'referencias',
        title: 'Referências visuais',
        shortLabel: 'Referências',
      },
      { key: 'resumo', title: 'Resumo e envio', shortLabel: 'Resumo' },
    )

    return steps
  }

  const activeSteps = getActiveSteps(data)
  const safeIndex = Math.min(Math.max(0, currentStepIndex), activeSteps.length - 1)
  const activeStep = activeSteps[safeIndex] || activeSteps[0]

  const updateData = (fields: Partial<BriefingData>) => {
    const mudaRecomendacao = Object.keys(fields).some((k) =>
      CAMPOS_RECOMENDACAO.includes(k as keyof BriefingData),
    )
    setData((prev) => {
      const next = { ...prev, ...fields }
      if (mudaRecomendacao) next.recomendacao = null
      return next
    })
  }

  const goNext = () => {
    setDirection('forward')
    if (returnToSummary) {
      // Retorna direto ao resumo se estava em modo edição
      const resumoIndex = activeSteps.findIndex((s) => s.key === 'resumo')
      if (resumoIndex !== -1) {
        setReturnToSummary(false)
        setCurrentStepIndex(resumoIndex)
        return
      }
    }

    if (safeIndex < activeSteps.length - 1) {
      setCurrentStepIndex(safeIndex + 1)
    }
  }

  const goBack = () => {
    setDirection('back')
    if (safeIndex > 0) {
      setCurrentStepIndex(safeIndex - 1)
    }
  }

  const goToStepKey = (key: StepKey, returnSummary: boolean = false) => {
    const idx = activeSteps.findIndex((s) => s.key === key)
    if (idx !== -1) {
      setDirection(idx < safeIndex ? 'back' : 'forward')
      setReturnToSummary(returnSummary)
      setCurrentStepIndex(idx)
    }
  }

  const resetBriefing = () => {
    setData(INITIAL_BRIEFING_DATA)
    setCurrentStepIndex(0)
    setReturnToSummary(false)
    setReferenciasArquivosState([])
    setEnviado(false)
    try {
      sessionStorage.removeItem(STORAGE_KEY)
      sessionStorage.removeItem(STEP_STORAGE_KEY)
      sessionStorage.removeItem(ENVIADO_STORAGE_KEY)
    } catch {
      /* intentionally ignored */
    }
  }

  // Progresso percentual baseado nas etapas respondidas
  // Resumo é 100%
  const progressPercentage =
    activeSteps.length > 1 ? Math.round((safeIndex / (activeSteps.length - 1)) * 100) : 0

  return (
    <BriefingContext.Provider
      value={{
        data,
        updateData,
        currentStepIndex: safeIndex,
        setCurrentStepIndex,
        activeSteps,
        activeStep,
        direction,
        setDirection,
        returnToSummary,
        setReturnToSummary,
        enviado,
        setEnviado,
        goNext,
        goBack,
        goToStepKey,
        resetBriefing,
        progressPercentage,
        referenciasArquivos,
        setReferenciasArquivos,
      }}
    >
      {children}
    </BriefingContext.Provider>
  )
}

export function useBriefing() {
  const ctx = useContext(BriefingContext)
  if (!ctx) {
    throw new Error('useBriefing must be used within a BriefingProvider')
  }
  return ctx
}
