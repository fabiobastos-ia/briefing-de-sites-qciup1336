import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Loader2, LogIn, Package, Save, TableProperties } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/hooks/use-toast'
import pb from '@/lib/pocketbase/client'
import { MERCADO_LABEL } from '@/lib/mercado'

type Mercado = 'br' | 'eu'

interface LinhaBriefing {
  id: string
  created: string
  mercado: string
  tipo: string
  negocio: string
  nome: string
  whatsapp: string
  email: string
  pacoteEscolhido: string
  pacoteRecomendado: string
  investimento: string
  investimentoLivre: string
  casoEspecial: boolean
  interesseManutencao: string
  // Imagens de referência anexadas ao briefing (nome + URL do arquivo no banco).
  referencias: { nome: string; url: string }[]
}

interface LinhaPacote {
  id: string
  mercado: Mercado
  slug: string
  nome: string
  preco_exibicao: string
  resumo: string
  prazo_entrega: string
  funcionalidades: string[]
  perfil_cliente: string
  resumo_en: string
  resumo_es: string
  prazo_entrega_en: string
  prazo_entrega_es: string
  funcionalidades_en: string[]
  funcionalidades_es: string[]
  perfil_cliente_en: string
  perfil_cliente_es: string
  ativo: boolean
}

// Abas de idioma do formulário do pacote (pt = campos base).
type IdiomaPacote = 'pt' | 'en' | 'es'

// Painel administrativo protegido: briefings enviados + edição da coleção `pacotes`.
// Alterar um pacote nunca altera briefings já enviados (são registros independentes).
export default function Admin() {
  const { toast } = useToast()

  const [authed, setAuthed] = useState(pb.authStore.isValid)
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [loggingIn, setLoggingIn] = useState(false)
  const [tab, setTab] = useState<'briefings' | 'pacotes'>('briefings')

  // --- Briefings ---
  const [briefings, setBriefings] = useState<LinhaBriefing[]>([])
  const [filtroMercado, setFiltroMercado] = useState<'todos' | Mercado>('todos')
  const [filtroData, setFiltroData] = useState('')
  const [carregandoBriefings, setCarregandoBriefings] = useState(false)
  const [paginaBriefings, setPaginaBriefings] = useState(1)
  const [totalPaginasBriefings, setTotalPaginasBriefings] = useState(1)
  const [totalBriefings, setTotalBriefings] = useState(0)

  // --- Pacotes ---
  const [pacotes, setPacotes] = useState<LinhaPacote[]>([])
  const [carregandoPacotes, setCarregandoPacotes] = useState(false)
  const [salvandoId, setSalvandoId] = useState('')
  const [idiomaPacote, setIdiomaPacote] = useState<IdiomaPacote>('pt')

  // Campos de texto do formulário conforme o idioma ativo da aba
  // (pt edita os campos base; en/es editam os campos _en/_es).
  const campoIdioma = (p: LinhaPacote, base: string) =>
    idiomaPacote === 'pt' ? base : `${base}_${idiomaPacote}`
  const getCampoIdioma = (p: LinhaPacote, base: string): string =>
    String((p as unknown as Record<string, unknown>)[campoIdioma(p, base)] ?? '')
  const setCampoIdioma = (id: string, base: string, valor: string) => {
    const campo = campoIdioma(pacotes.find((x) => x.id === id) ?? ({} as LinhaPacote), base)
    updateLocal(id, { [campo]: valor } as Partial<LinhaPacote>)
  }
  const getFuncIdioma = (p: LinhaPacote): string[] => {
    const k = idiomaPacote === 'pt' ? 'funcionalidades' : `funcionalidades_${idiomaPacote}`
    return ((p as unknown as Record<string, unknown>)[k] as string[]) ?? []
  }
  const setFuncIdioma = (id: string, linhas: string[]) => {
    const k = idiomaPacote === 'pt' ? 'funcionalidades' : `funcionalidades_${idiomaPacote}`
    updateLocal(id, { [k]: linhas } as Partial<LinhaPacote>)
  }

  useEffect(() => {
    document.title = 'Painel Admin | Orvy Lab'
  }, [])

  useEffect(() => {
    if (!authed) return
    if (tab === 'briefings') carregarBriefings()
    else carregarPacotes()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authed, tab])

  const login = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoggingIn(true)
    try {
      await pb.collection('users').authWithPassword(email, senha)
      setAuthed(true)
    } catch {
      toast({ title: 'E-mail ou senha inválidos.', variant: 'destructive' })
    } finally {
      setLoggingIn(false)
    }
  }

  const logout = () => {
    pb.authStore.clear()
    setAuthed(false)
  }

  const carregarBriefings = useCallback(
    async (pagina = 1) => {
      setCarregandoBriefings(true)
      try {
        const filtro: string[] = []
        if (filtroMercado !== 'todos') filtro.push(`mercado = "${filtroMercado}"`)
        if (filtroData) filtro.push(`created >= "${filtroData} 00:00:00"`)
        const records = await pb.collection('briefings').getList(pagina, 100, {
          sort: '-created',
          ...(filtro.length ? { filter: filtro.join(' && ') } : {}),
        })
        setPaginaBriefings(records.page)
        setTotalPaginasBriefings(Math.max(1, records.totalPages))
        setTotalBriefings(records.totalItems)
        setBriefings(
          records.items.map((r) => ({
            id: String(r.id),
            created: String(r.created ?? ''),
            mercado: String(r.mercado ?? ''),
            tipo: String(r.tipo ?? ''),
            negocio: String(r.negocio ?? ''),
            nome: String(r.nome ?? ''),
            whatsapp: String(r.whatsapp ?? ''),
            email: String(r.email ?? ''),
            pacoteEscolhido: String(r.pacote_escolhido ?? ''),
            pacoteRecomendado: String(r.pacote_recomendado ?? ''),
            investimento: String(r.investimento_estimado ?? ''),
            investimentoLivre: String(r.investimento_livre ?? ''),
            casoEspecial: Boolean(r.caso_especial),
            interesseManutencao: String(r.interesse_manutencao ?? ''),
            referencias: (Array.isArray(r.referencias) ? r.referencias : []).map((f: unknown) => ({
              nome: String(f),
              url: pb.files.getURL(r, String(f)),
            })),
          })),
        )
      } catch {
        toast({ title: 'Falha ao carregar briefings.', variant: 'destructive' })
      } finally {
        setCarregandoBriefings(false)
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    },
    [filtroMercado, filtroData],
  )

  const carregarPacotes = useCallback(async () => {
    setCarregandoPacotes(true)
    try {
      const records = await pb.collection('pacotes').getFullList({ sort: 'mercado,ordem' })
      setPacotes(
        records.map((r) => ({
          id: String(r.id),
          mercado: String(r.mercado ?? 'br') as Mercado,
          slug: String(r.slug ?? ''),
          nome: String(r.nome ?? ''),
          preco_exibicao: String(r.preco_exibicao ?? ''),
          resumo: String(r.resumo ?? ''),
          prazo_entrega: String(r.prazo_entrega ?? ''),
          funcionalidades: Array.isArray(r.funcionalidades) ? r.funcionalidades.map(String) : [],
          perfil_cliente: String(r.perfil_cliente ?? ''),
          resumo_en: String(r.resumo_en ?? ''),
          resumo_es: String(r.resumo_es ?? ''),
          prazo_entrega_en: String(r.prazo_entrega_en ?? ''),
          prazo_entrega_es: String(r.prazo_entrega_es ?? ''),
          funcionalidades_en: Array.isArray(r.funcionalidades_en)
            ? r.funcionalidades_en.map(String)
            : [],
          funcionalidades_es: Array.isArray(r.funcionalidades_es)
            ? r.funcionalidades_es.map(String)
            : [],
          perfil_cliente_en: String(r.perfil_cliente_en ?? ''),
          perfil_cliente_es: String(r.perfil_cliente_es ?? ''),
          ativo: Boolean(r.ativo),
        })),
      )
    } catch {
      toast({ title: 'Falha ao carregar pacotes.', variant: 'destructive' })
    } finally {
      setCarregandoPacotes(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const updateLocal = (id: string, fields: Partial<LinhaPacote>) => {
    setPacotes((prev) => prev.map((p) => (p.id === id ? { ...p, ...fields } : p)))
  }

  const salvarPacote = async (p: LinhaPacote) => {
    setSalvandoId(p.id)
    try {
      await pb.collection('pacotes').update(p.id, {
        nome: p.nome,
        preco_exibicao: p.preco_exibicao,
        resumo: p.resumo,
        prazo_entrega: p.prazo_entrega,
        funcionalidades: p.funcionalidades,
        perfil_cliente: p.perfil_cliente,
        resumo_en: p.resumo_en,
        resumo_es: p.resumo_es,
        prazo_entrega_en: p.prazo_entrega_en,
        prazo_entrega_es: p.prazo_entrega_es,
        funcionalidades_en: p.funcionalidades_en,
        funcionalidades_es: p.funcionalidades_es,
        perfil_cliente_en: p.perfil_cliente_en,
        perfil_cliente_es: p.perfil_cliente_es,
        ativo: p.ativo,
      })
      toast({ title: `Pacote "${p.nome}" salvo.` })
    } catch {
      toast({ title: 'Falha ao salvar o pacote.', variant: 'destructive' })
    } finally {
      setSalvandoId('')
    }
  }

  if (!authed) {
    return (
      <div className="flex-1 flex flex-col justify-center items-center px-4 py-16">
        <form
          onSubmit={login}
          className="w-full max-w-[380px] p-6 rounded-2xl border border-[#2A3047] bg-[#151926] space-y-4"
        >
          <h1 className="text-xl font-extrabold text-[#F2F4FA] flex items-center gap-2">
            <LogIn className="size-5 text-primary" aria-hidden="true" />
            Painel Admin
          </h1>
          <p className="text-sm text-muted-foreground">Acesso restrito à equipe Orvy Lab.</p>
          <div className="space-y-1">
            <Label htmlFor="admin-email" className="text-sm font-semibold text-[#F2F4FA]">
              E-mail
            </Label>
            <Input
              id="admin-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="bg-[#0E1118] border-[#2A3047] text-[#F2F4FA] focus-visible:ring-primary h-10"
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="admin-senha" className="text-sm font-semibold text-[#F2F4FA]">
              Senha
            </Label>
            <Input
              id="admin-senha"
              type="password"
              autoComplete="current-password"
              required
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              className="bg-[#0E1118] border-[#2A3047] text-[#F2F4FA] focus-visible:ring-primary h-10"
            />
          </div>
          <Button
            type="submit"
            disabled={loggingIn}
            className="w-full h-11 rounded-xl bg-primary text-[#06251F] hover:bg-[#14B8A6] font-bold"
          >
            {loggingIn ? <Loader2 className="size-4 animate-spin" /> : 'Entrar'}
          </Button>
        </form>
      </div>
    )
  }

  return (
    <div className="flex-1 w-full px-4 sm:px-6 py-8">
      <div className="max-w-[1100px] mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-extrabold text-[#F2F4FA]">Painel Admin</h1>
          <div className="flex items-center gap-2">
            <Button asChild variant="ghost" size="sm" className="text-muted-foreground">
              <Link to="/">Voltar ao site</Link>
            </Button>
            <Button variant="outline" size="sm" onClick={logout} className="border-[#2A3047]">
              Sair
            </Button>
          </div>
        </div>

        <div className="flex gap-2" role="tablist" aria-label="Seções do painel">
          {(
            [
              ['briefings', 'Briefings', TableProperties],
              ['pacotes', 'Pacotes', Package],
            ] as const
          ).map(([key, label, Icon]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={tab === key}
              onClick={() => setTab(key)}
              className={`px-4 h-10 rounded-xl border text-sm font-bold transition-all flex items-center gap-2 ${
                tab === key
                  ? 'border-primary bg-primary/15 text-primary'
                  : 'border-[#2A3047] bg-[#151926] text-muted-foreground hover:text-[#F2F4FA]'
              }`}
            >
              <Icon className="size-4" aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>

        {tab === 'briefings' && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-end gap-3">
              <div className="space-y-1">
                <Label
                  htmlFor="filtro-mercado"
                  className="text-xs font-semibold text-muted-foreground"
                >
                  Mercado
                </Label>
                <select
                  id="filtro-mercado"
                  value={filtroMercado}
                  onChange={(e) => setFiltroMercado(e.target.value as 'todos' | Mercado)}
                  className="h-10 rounded-xl border border-[#2A3047] bg-[#151926] text-sm text-[#F2F4FA] px-3"
                >
                  <option value="todos">Todos</option>
                  <option value="br">{MERCADO_LABEL.br}</option>
                  <option value="eu">{MERCADO_LABEL.eu}</option>
                </select>
              </div>
              <div className="space-y-1">
                <Label
                  htmlFor="filtro-data"
                  className="text-xs font-semibold text-muted-foreground"
                >
                  A partir de
                </Label>
                <Input
                  id="filtro-data"
                  type="date"
                  value={filtroData}
                  onChange={(e) => setFiltroData(e.target.value)}
                  className="h-10 bg-[#151926] border-[#2A3047] text-[#F2F4FA]"
                />
              </div>
              <Button
                type="button"
                size="sm"
                onClick={() => carregarBriefings(1)}
                className="h-10 rounded-xl bg-primary text-[#06251F] hover:bg-[#14B8A6] font-bold"
              >
                Filtrar
              </Button>
            </div>

            {carregandoBriefings ? (
              <div className="flex items-center gap-2 text-sm text-muted-foreground py-8 justify-center">
                <Loader2 className="size-4 animate-spin text-primary" /> Carregando...
              </div>
            ) : briefings.length === 0 ? (
              <p className="text-sm text-muted-foreground py-8 text-center">
                Nenhum briefing encontrado.
              </p>
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-[#2A3047]">
                <table className="w-full text-sm">
                  <thead className="bg-[#1C2133] text-left">
                    <tr className="text-xs uppercase tracking-wider text-muted-foreground">
                      <th scope="col" className="px-3 py-2.5 font-bold">
                        Data
                      </th>
                      <th scope="col" className="px-3 py-2.5 font-bold">
                        Mercado
                      </th>
                      <th scope="col" className="px-3 py-2.5 font-bold">
                        Negócio
                      </th>
                      <th scope="col" className="px-3 py-2.5 font-bold">
                        Cliente
                      </th>
                      <th scope="col" className="px-3 py-2.5 font-bold">
                        Tipo
                      </th>
                      <th scope="col" className="px-3 py-2.5 font-bold">
                        Pacote
                      </th>
                      <th scope="col" className="px-3 py-2.5 font-bold">
                        Investimento
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {briefings.map((b) => (
                      <tr key={b.id} className="border-t border-[#2A3047]/60 align-top">
                        <td className="px-3 py-2.5 text-muted-foreground whitespace-nowrap">
                          {new Date(b.created).toLocaleDateString('pt-BR')}
                        </td>
                        <td className="px-3 py-2.5">
                          <Badge
                            variant="outline"
                            className="border-primary/40 text-primary text-[10px]"
                          >
                            {(MERCADO_LABEL as Record<string, string>)[b.mercado] ?? b.mercado}
                          </Badge>
                        </td>
                        <td className="px-3 py-2.5 font-semibold text-[#F2F4FA]">{b.negocio}</td>
                        <td className="px-3 py-2.5">
                          <span className="text-[#F2F4FA]">{b.nome}</span>
                          <span className="block text-xs text-muted-foreground">{b.whatsapp}</span>
                          {b.email && (
                            <span className="block text-xs text-muted-foreground">{b.email}</span>
                          )}
                        </td>
                        <td className="px-3 py-2.5 text-muted-foreground">{b.tipo}</td>
                        <td className="px-3 py-2.5">
                          <span className="text-[#F2F4FA]">{b.pacoteEscolhido || '—'}</span>
                          {b.pacoteRecomendado && (
                            <span className="block text-xs text-primary">
                              IA: {b.pacoteRecomendado}
                            </span>
                          )}
                          {b.casoEspecial && (
                            <span className="block text-xs text-amber-300">Caso especial</span>
                          )}
                        </td>
                        <td className="px-3 py-2.5 text-muted-foreground">
                          {b.investimento || b.investimentoLivre || '—'}
                          {b.interesseManutencao === 'Sim' && (
                            <span className="block text-xs text-primary">Manutenção: sim</span>
                          )}
                        </td>
                      </tr>
                    ))}

                    {/* Linha de miniaturas: só existe quando o briefing tem imagens
                        de referência — sem imagens, nada muda visualmente. */}
                    {briefings.some((b) => b.referencias.length > 0) && (
                      <tr className="border-t border-[#2A3047]/60">
                        <td colSpan={7} className="px-3 py-2.5">
                          <ul className="flex flex-wrap gap-2">
                            {briefings.flatMap((b) =>
                              b.referencias.map((ref) => (
                                <li key={`${b.id}-${ref.nome}`}>
                                  <a
                                    href={ref.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    title={ref.nome}
                                    className="block rounded-lg border border-[#2A3047] overflow-hidden hover:border-primary focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
                                  >
                                    <img
                                      src={ref.url}
                                      alt={`Referência de ${b.negocio}: ${ref.nome}`}
                                      width={80}
                                      height={80}
                                      loading="lazy"
                                      className="size-20 object-cover"
                                    />
                                  </a>
                                </li>
                              )),
                            )}
                          </ul>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {!carregandoBriefings && totalBriefings > 0 && (
              <nav
                aria-label="Paginação de briefings"
                className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground"
              >
                <span>
                  Página {paginaBriefings} de {totalPaginasBriefings} · {totalBriefings} briefings
                </span>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={paginaBriefings <= 1}
                    onClick={() => carregarBriefings(paginaBriefings - 1)}
                    className="h-9 rounded-xl border-[#2A3047] bg-[#151926] text-[#F2F4FA]"
                  >
                    Anterior
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={paginaBriefings >= totalPaginasBriefings}
                    onClick={() => carregarBriefings(paginaBriefings + 1)}
                    className="h-9 rounded-xl border-[#2A3047] bg-[#151926] text-[#F2F4FA]"
                  >
                    Próxima
                  </Button>
                </div>
              </nav>
            )}
          </section>
        )}

        {tab === 'pacotes' && (
          <section className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Edite os pacotes exibidos no formulário por mercado. Briefings já enviados não são
              alterados.
            </p>
            {carregandoPacotes ? (
              <div className="flex items-center gap-2 text-sm text-muted-foreground py-8 justify-center">
                <Loader2 className="size-4 animate-spin text-primary" /> Carregando...
              </div>
            ) : (
              pacotes.map((p) => (
                <div
                  key={p.id}
                  className="p-4 rounded-2xl border border-[#2A3047] bg-[#151926] space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <Badge
                        variant="outline"
                        className="border-primary/40 text-primary text-[10px]"
                      >
                        {MERCADO_LABEL[p.mercado]}
                      </Badge>
                      <span className="text-xs uppercase tracking-wider text-muted-foreground font-bold">
                        {p.slug}
                      </span>
                    </div>
                    <label className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
                      <Switch
                        checked={p.ativo}
                        onCheckedChange={(v) => updateLocal(p.id, { ativo: v })}
                      />
                      Ativo
                    </label>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label className="text-xs font-semibold text-muted-foreground">Nome</Label>
                      <Input
                        value={p.nome}
                        onChange={(e) => updateLocal(p.id, { nome: e.target.value })}
                        className="bg-[#0E1118] border-[#2A3047] text-[#F2F4FA] h-9"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs font-semibold text-muted-foreground">
                        Preço exibido
                      </Label>
                      <Input
                        value={p.preco_exibicao}
                        onChange={(e) => updateLocal(p.id, { preco_exibicao: e.target.value })}
                        className="bg-[#0E1118] border-[#2A3047] text-[#F2F4FA] h-9"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs font-semibold text-muted-foreground">Prazo</Label>
                      <Input
                        value={p.prazo_entrega}
                        onChange={(e) => updateLocal(p.id, { prazo_entrega: e.target.value })}
                        className="bg-[#0E1118] border-[#2A3047] text-[#F2F4FA] h-9"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs font-semibold text-muted-foreground">
                        Perfil recomendado
                      </Label>
                      <Input
                        value={p.perfil_cliente}
                        onChange={(e) => updateLocal(p.id, { perfil_cliente: e.target.value })}
                        className="bg-[#0E1118] border-[#2A3047] text-[#F2F4FA] h-9"
                      />
                    </div>
                  </div>

                  {/* Abas de idioma do pacote: editar um idioma não afeta os outros */}
                  <div className="flex gap-2" role="tablist" aria-label="Idioma do pacote">
                    {(
                      [
                        ['pt', 'Português'],
                        ['en', 'Inglês (EN)'],
                        ['es', 'Espanhol (ES)'],
                      ] as const
                    ).map(([key, lbl]) => (
                      <button
                        key={key}
                        type="button"
                        role="tab"
                        aria-selected={idiomaPacote === key}
                        onClick={() => setIdiomaPacote(key)}
                        className={`px-3 h-8 rounded-lg border text-xs font-bold transition-all ${
                          idiomaPacote === key
                            ? 'border-primary bg-primary/15 text-primary'
                            : 'border-[#2A3047] bg-[#151926] text-muted-foreground hover:text-[#F2F4FA]'
                        }`}
                      >
                        {lbl}
                      </button>
                    ))}
                  </div>

                  <div className="space-y-1">
                    <Label className="text-xs font-semibold text-muted-foreground">
                      {idiomaPacote === 'pt' ? 'Prazo' : 'Prazo (idioma ativo)'}
                    </Label>
                    <Input
                      value={getCampoIdioma(p, 'prazo_entrega')}
                      onChange={(e) => setCampoIdioma(p.id, 'prazo_entrega', e.target.value)}
                      className="bg-[#0E1118] border-[#2A3047] text-[#F2F4FA] h-9"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs font-semibold text-muted-foreground">
                      {idiomaPacote === 'pt'
                        ? 'Perfil recomendado'
                        : 'Perfil recomendado (idioma ativo)'}
                    </Label>
                    <Input
                      value={getCampoIdioma(p, 'perfil_cliente')}
                      onChange={(e) => setCampoIdioma(p.id, 'perfil_cliente', e.target.value)}
                      className="bg-[#0E1118] border-[#2A3047] text-[#F2F4FA] h-9"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs font-semibold text-muted-foreground">Resumo</Label>
                    <Textarea
                      value={getCampoIdioma(p, 'resumo')}
                      onChange={(e) => setCampoIdioma(p.id, 'resumo', e.target.value)}
                      rows={2}
                      className="bg-[#0E1118] border-[#2A3047] text-[#F2F4FA]"
                    />
                  </div>

                  <div className="space-y-1">
                    <Label className="text-xs font-semibold text-muted-foreground">
                      Funcionalidades (uma por linha)
                    </Label>
                    <Textarea
                      value={getFuncIdioma(p).join('\n')}
                      onChange={(e) =>
                        setFuncIdioma(
                          p.id,
                          e.target.value.split('\n').filter((l) => l.trim()),
                        )
                      }
                      rows={4}
                      className="bg-[#0E1118] border-[#2A3047] text-[#F2F4FA]"
                    />
                  </div>

                  <div className="flex justify-end">
                    <Button
                      type="button"
                      size="sm"
                      disabled={salvandoId === p.id}
                      onClick={() => salvarPacote(p)}
                      className="h-9 rounded-xl bg-primary text-[#06251F] hover:bg-[#14B8A6] font-bold"
                    >
                      {salvandoId === p.id ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : (
                        <>
                          <Save className="size-4 mr-1.5" /> Salvar
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              ))
            )}
          </section>
        )}
      </div>
    </div>
  )
}
