// Migração 0006 — campos de idioma na coleção `pacotes` (aditiva, sem destruir nada).
// - Adiciona resumo_en/resumo_es, perfil_cliente_en/_es, prazo_entrega_en/_es (text)
//   e funcionalidades_en/_es (json).
// - Seed idempotente: preenche EN e ES com traduções revisadas dos 6 registros
//   existentes (3 BR + 3 EU), somente se o campo estiver vazio.
// Preços, moedas, nomes e campos base em português permanecem intactos.
migrate(
  (app) => {
    const col = app.findCollectionByNameOrId('pacotes')

    const novosCampos = [
      { name: 'resumo_en', type: 'text' },
      { name: 'resumo_es', type: 'text' },
      { name: 'perfil_cliente_en', type: 'text' },
      { name: 'perfil_cliente_es', type: 'text' },
      { name: 'prazo_entrega_en', type: 'text' },
      { name: 'prazo_entrega_es', type: 'text' },
      { name: 'funcionalidades_en', type: 'json' },
      { name: 'funcionalidades_es', type: 'json' },
    ]
    for (const f of novosCampos) {
      const campo =
        f.type === 'json' ? new JSONField({ name: f.name }) : new TextField({ name: f.name })
      try {
        col.fields.add(campo)
      } catch (err) {
        // Campo já existe (migração reprocessada): segue.
        if (String(err).indexOf('already exists') === -1) throw err
      }
    }
    app.save(col)

    // Traduções revisadas (não automáticas) por mercado+slug.
    const traducoes = {
      'br|start': {
        resumo_en: 'Lean, objective site to present your business.',
        resumo_es: 'Sitio web sencillo y objetivo para presentar tu negocio.',
        perfil_cliente_en: 'Freelancers and small businesses',
        perfil_cliente_es: 'Autónomos y pequeños negocios',
        prazo_entrega_en: 'Delivery within 48h',
        prazo_entrega_es: 'Entrega en hasta 48 h',
        funcionalidades_en: [
          'Up to 5 sections',
          'Contact form',
          'WhatsApp integration',
          'Responsive',
        ],
        funcionalidades_es: [
          'Hasta 5 secciones',
          'Formulario de contacto',
          'WhatsApp integrado',
          'Responsivo',
        ],
      },
      'br|advanced': {
        resumo_en: 'Elaborate design, more sections and integrations.',
        resumo_es: 'Diseño elaborado, más secciones e integraciones.',
        perfil_cliente_en: 'Growing companies',
        perfil_cliente_es: 'Empresas en crecimiento',
        prazo_entrega_en: '3 to 7 business days',
        prazo_entrega_es: '3 a 7 días hábiles',
        funcionalidades_en: [
          'Custom design',
          'Many sections',
          'Blog',
          'Enhanced SEO',
          'Multiple integrations',
        ],
        funcionalidades_es: [
          'Diseño personalizado',
          'Muchas secciones',
          'Blog',
          'SEO mejorado',
          'Integraciones múltiples',
        ],
      },
      'br|ultra': {
        resumo_en: 'Systems, admin areas and tailored projects.',
        resumo_es: 'Sistemas, áreas de administración y proyectos a medida.',
        perfil_cliente_en: 'Operations with their own system',
        perfil_cliente_es: 'Operaciones con sistema propio',
        prazo_entrega_en: 'Timeline under project review',
        prazo_entrega_es: 'Plazo sujeto a análisis del proyecto',
        funcionalidades_en: [
          'Admin area',
          'Dashboards',
          'Automations',
          'Complex integrations',
          'Large catalogues',
        ],
        funcionalidades_es: [
          'Área de administración',
          'Dashboards',
          'Automatizaciones',
          'Integraciones complejas',
          'Catálogos grandes',
        ],
      },
      'eu|start': {
        resumo_en: 'Lean, focused website to present your business.',
        resumo_es: 'Sitio web sencillo y enfocado para presentar tu negocio.',
        perfil_cliente_en: 'Freelancers and small businesses',
        perfil_cliente_es: 'Autónomos y pequeños negocios',
        prazo_entrega_en: 'Delivery within 48h',
        prazo_entrega_es: 'Entrega en hasta 48 h',
        funcionalidades_en: [
          'Up to 5 sections',
          'Contact form',
          'WhatsApp integration',
          'Responsive',
        ],
        funcionalidades_es: [
          'Hasta 5 secciones',
          'Formulario de contacto',
          'WhatsApp integrado',
          'Responsivo',
        ],
      },
      'eu|advanced': {
        resumo_en: 'Elaborate design, more sections and integrations.',
        resumo_es: 'Diseño elaborado, más secciones e integraciones.',
        perfil_cliente_en: 'Growing companies',
        perfil_cliente_es: 'Empresas en crecimiento',
        prazo_entrega_en: '3 to 7 business days',
        prazo_entrega_es: '3 a 7 días hábiles',
        funcionalidades_en: [
          'Custom design',
          'Many sections',
          'Blog',
          'Enhanced SEO',
          'Multiple integrations',
        ],
        funcionalidades_es: [
          'Diseño personalizado',
          'Muchas secciones',
          'Blog',
          'SEO mejorado',
          'Integraciones múltiples',
        ],
      },
      'eu|ultra': {
        resumo_en: 'Systems, admin areas and tailored projects.',
        resumo_es: 'Sistemas, áreas de administración y proyectos a medida.',
        perfil_cliente_en: 'Operations with their own system',
        perfil_cliente_es: 'Operaciones con sistema propio',
        prazo_entrega_en: 'Timeline under project review',
        prazo_entrega_es: 'Plazo sujeto a análisis del proyecto',
        funcionalidades_en: [
          'Admin area',
          'Dashboards',
          'Automations',
          'Complex integrations',
          'Large catalogues',
        ],
        funcionalidades_es: [
          'Área de administración',
          'Dashboards',
          'Automatizaciones',
          'Integraciones complejas',
          'Catálogos grandes',
        ],
      },
    }

    for (const chave in traducoes) {
      const sep = chave.indexOf('|')
      const m = chave.slice(0, sep)
      const s = chave.slice(sep + 1)
      const existentes = app.findRecordsByFilter(
        'pacotes',
        'mercado = {:m} && slug = {:s}',
        '',
        1,
        0,
        {
          m: m,
          s: s,
        },
      )
      if (!existentes || existentes.length === 0) continue
      const r = existentes[0]
      const tr = traducoes[chave]
      // Idempotente: só preenche se o campo ainda estiver vazio.
      if (!r.getString('resumo_en')) r.set('resumo_en', tr.resumo_en)
      if (!r.getString('resumo_es')) r.set('resumo_es', tr.resumo_es)
      if (!r.getString('perfil_cliente_en')) r.set('perfil_cliente_en', tr.perfil_cliente_en)
      if (!r.getString('perfil_cliente_es')) r.set('perfil_cliente_es', tr.perfil_cliente_es)
      if (!r.getString('prazo_entrega_en')) r.set('prazo_entrega_en', tr.prazo_entrega_en)
      if (!r.getString('prazo_entrega_es')) r.set('prazo_entrega_es', tr.prazo_entrega_es)
      const fEn = r.get('funcionalidades_en')
      if (!fEn || (Array.isArray(fEn) && fEn.length === 0))
        r.set('funcionalidades_en', tr.funcionalidades_en)
      const fEs = r.get('funcionalidades_es')
      if (!fEs || (Array.isArray(fEs) && fEs.length === 0))
        r.set('funcionalidades_es', tr.funcionalidades_es)
      app.save(r)
    }
  },
  (app) => {
    // Down: remove apenas os campos adicionados ( registros permanecem).
    try {
      const col = app.findCollectionByNameOrId('pacotes')
      const nomes = [
        'resumo_en',
        'resumo_es',
        'perfil_cliente_en',
        'perfil_cliente_es',
        'prazo_entrega_en',
        'prazo_entrega_es',
        'funcionalidades_en',
        'funcionalidades_es',
      ]
      for (const n of nomes) {
        try {
          col.fields.removeByName(n)
        } catch (_) {}
      }
      app.save(col)
    } catch (_) {}
  },
)
