// Coleção pacotes (fonte única de preços por mercado) + seed idempotente.
// Valores BR definidos pelo cliente. Valores EU são PROVISÓRIOS (pendentes de aprovação).
migrate(
  (app) => {
    const collection = new Collection({
      name: 'pacotes',
      type: 'base',
      // Leitura pública apenas de registros ativos; autenticados veem todos (painel).
      listRule: 'ativo = true || @request.auth.id != ""',
      viewRule: 'ativo = true || @request.auth.id != ""',
      createRule: '@request.auth.id != ""',
      updateRule: '@request.auth.id != ""',
      deleteRule: '@request.auth.id != ""',
      fields: [
        { name: 'mercado', type: 'text', required: true },
        { name: 'slug', type: 'text', required: true },
        { name: 'ativo', type: 'bool' },
        { name: 'ordem', type: 'number' },
        { name: 'nome', type: 'text', required: true },
        { name: 'faixa_preco_min', type: 'number' },
        { name: 'faixa_preco_max', type: 'number' },
        { name: 'preco_exibicao', type: 'text', required: true },
        { name: 'resumo', type: 'text' },
        { name: 'funcionalidades', type: 'json' },
        { name: 'perfil_cliente', type: 'text' },
        { name: 'prazo_entrega', type: 'text' },
        { name: 'recomendacao_score_base', type: 'number' },
        { name: 'provisorio', type: 'bool' },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: ['CREATE UNIQUE INDEX idx_pacotes_mercado_slug ON pacotes (mercado, slug)'],
    })
    app.save(collection)

    const seeds = [
      // BR — valores definidos pelo cliente
      {
        mercado: 'br',
        slug: 'start',
        ordem: 1,
        nome: 'START',
        faixa_preco_min: 300,
        faixa_preco_max: 600,
        preco_exibicao: 'R$ 300 a R$ 600',
        resumo: 'Site enxuto e objetivo para apresentar seu negócio.',
        funcionalidades: [
          'Até 5 seções',
          'Formulário de contato',
          'WhatsApp integrado',
          'Responsivo',
        ],
        perfil_cliente: 'Autônomos e pequenos negócios',
        prazo_entrega: 'Entrega em até 48h',
        recomendacao_score_base: 1,
        provisorio: false,
      },
      {
        mercado: 'br',
        slug: 'advanced',
        ordem: 2,
        nome: 'ADVANCED',
        faixa_preco_min: 1200,
        faixa_preco_max: 1800,
        preco_exibicao: 'R$ 1.200 a R$ 1.800',
        resumo: 'Design elaborado, mais seções e integrações.',
        funcionalidades: [
          'Design personalizado',
          'Muitas seções',
          'Blog',
          'SEO aprimorado',
          'Integrações múltiplas',
        ],
        perfil_cliente: 'Empresas em crescimento',
        prazo_entrega: '3 a 7 dias úteis',
        recomendacao_score_base: 2,
        provisorio: false,
      },
      {
        mercado: 'br',
        slug: 'ultra',
        ordem: 3,
        nome: 'ULTRA',
        faixa_preco_min: 3000,
        faixa_preco_max: null,
        preco_exibicao: 'A partir de R$ 3.000',
        resumo: 'Sistemas, áreas administrativas e projetos sob medida.',
        funcionalidades: [
          'Área administrativa',
          'Dashboards',
          'Automações',
          'Integrações complexas',
          'Grandes catálogos',
        ],
        perfil_cliente: 'Operações com sistema próprio',
        prazo_entrega: 'Prazo sob análise do projeto',
        recomendacao_score_base: 3,
        provisorio: false,
      },
      // EU — PROVISÓRIOS, pendentes de aprovação. Nunca converter de BRL.
      {
        mercado: 'eu',
        slug: 'start',
        ordem: 1,
        nome: 'START',
        faixa_preco_min: 199,
        faixa_preco_max: 349,
        preco_exibicao: '€199 to €349',
        resumo: 'Lean, focused website to present your business.',
        funcionalidades: ['Up to 5 sections', 'Contact form', 'WhatsApp integration', 'Responsive'],
        perfil_cliente: 'Freelancers and small businesses',
        prazo_entrega: 'Delivery within 48h',
        recomendacao_score_base: 1,
        provisorio: true,
      },
      {
        mercado: 'eu',
        slug: 'advanced',
        ordem: 2,
        nome: 'ADVANCED',
        faixa_preco_min: 699,
        faixa_preco_max: 999,
        preco_exibicao: '€699 to €999',
        resumo: 'Elaborate design, more sections and integrations.',
        funcionalidades: [
          'Custom design',
          'Many sections',
          'Blog',
          'Enhanced SEO',
          'Multiple integrations',
        ],
        perfil_cliente: 'Growing companies',
        prazo_entrega: '3 to 7 business days',
        recomendacao_score_base: 2,
        provisorio: true,
      },
      {
        mercado: 'eu',
        slug: 'ultra',
        ordem: 3,
        nome: 'ULTRA',
        faixa_preco_min: 1800,
        faixa_preco_max: null,
        preco_exibicao: 'From €1,800',
        resumo: 'Systems, admin areas and tailored projects.',
        funcionalidades: [
          'Admin area',
          'Dashboards',
          'Automations',
          'Complex integrations',
          'Large catalogues',
        ],
        perfil_cliente: 'Operations with their own system',
        prazo_entrega: 'Timeline under project review',
        recomendacao_score_base: 3,
        provisorio: true,
      },
    ]

    const col = app.findCollectionByNameOrId('pacotes')
    for (const s of seeds) {
      // Idempotente: não duplica se o par mercado+slug já existir.
      const existentes = app.findRecordsByFilter(
        'pacotes',
        'mercado = {:m} && slug = {:s}',
        '',
        1,
        0,
        { m: s.mercado, s: s.slug },
      )
      if (existentes && existentes.length > 0) continue
      const r = new Record(col)
      r.set('mercado', s.mercado)
      r.set('slug', s.slug)
      r.set('ativo', true)
      r.set('ordem', s.ordem)
      r.set('nome', s.nome)
      r.set('faixa_preco_min', s.faixa_preco_min)
      if (s.faixa_preco_max !== null) r.set('faixa_preco_max', s.faixa_preco_max)
      r.set('preco_exibicao', s.preco_exibicao)
      r.set('resumo', s.resumo)
      r.set('funcionalidades', s.funcionalidades)
      r.set('perfil_cliente', s.perfil_cliente)
      r.set('prazo_entrega', s.prazo_entrega)
      r.set('recomendacao_score_base', s.recomendacao_score_base)
      r.set('provisorio', s.provisorio)
      app.save(r)
    }
  },
  (app) => {
    try {
      const collection = app.findCollectionByNameOrId('pacotes')
      app.delete(collection)
    } catch (_) {}
  },
)
