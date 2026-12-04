// Endpoints comerciais do briefing Orvy Lab.
// - POST /backend/v1/recomendar-pacote : recomendação determinística (sem preço).
// - POST /backend/v1/briefing-comercial : valida, grava o briefing e devolve a mensagem do WhatsApp.
// Preços e prazos vêm SEMPRE da coleção `pacotes` (nunca são decididos aqui nem no frontend).
// Regra do JSVM: cada callback é autocontido (sem helpers de topo), por isso a lógica está inline.

routerAdd('POST', '/backend/v1/recomendar-pacote', (e) => {
  const MERCADOS = ['br', 'eu']
  const SLUGS = ['start', 'advanced', 'ultra']
  const RANK = { start: 1, advanced: 2, ultra: 3 }
  const MAX_BYTES = 20000
  const TEXTOS = {
    pt: {
      start: 'Seu projeto é um site enxuto e objetivo. Recomendamos o START.',
      advanced:
        'Seu projeto pede design mais elaborado, mais seções ou integrações. Recomendamos o ADVANCED.',
      ultra:
        'Seu projeto envolve sistema, área administrativa, automações ou grande catálogo. Recomendamos o ULTRA, com proposta personalizada do nosso time.',
      upgrade:
        'Para o escopo que você descreveu, o pacote {rec} atende melhor do que o {esc} escolhido. Você pode seguir com {esc}, mas vale considerar o upgrade.',
    },
    en: {
      start: 'Your project is a lean, focused website. We recommend START.',
      advanced:
        'Your project calls for a more elaborate design, more sections or integrations. We recommend ADVANCED.',
      ultra:
        'Your project involves a system, admin area, automations or a large catalogue. We recommend ULTRA, with a tailored proposal from our team.',
      upgrade:
        'For the scope you described, the {rec} package fits better than the {esc} you chose. You can continue with {esc}, but consider the upgrade.',
    },
    es: {
      start: 'Tu proyecto es un sitio web sencillo y enfocado. Recomendamos el START.',
      advanced:
        'Tu proyecto pide un diseño más elaborado, más secciones o integraciones. Recomendamos el ADVANCED.',
      ultra:
        'Tu proyecto implica un sistema, panel de administración, automatizaciones o un catálogo grande. Recomendamos el ULTRA, con una propuesta personalizada de nuestro equipo.',
      upgrade:
        'Para el alcance que describiste, el paquete {rec} encaja mejor que el {esc} elegido. Puedes continuar con {esc}, pero vale la pena considerar la mejora.',
    },
  }
  const pick = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
  const arr = (v, max) => {
    if (!Array.isArray(v)) return []
    return v
      .filter((x) => typeof x === 'string')
      .slice(0, max)
      .map((x) => x.slice(0, 120))
  }

  const body = e.requestInfo().body || {}
  if (JSON.stringify(body).length > MAX_BYTES) {
    return e.json(413, { error: 'payload_muito_grande' })
  }
  const mercado = pick(body.mercado, 5)
  if (!MERCADOS.includes(mercado)) return e.json(400, { error: 'mercado_invalido' })
  const b = body.briefing
  if (!b || typeof b !== 'object') return e.json(400, { error: 'briefing_invalido' })
  const IDIOMAS = ['pt-BR', 'en', 'es']
  const idiomaBruto = pick(b.idioma, 10)
  const idioma = IDIOMAS.includes(idiomaBruto) ? idiomaBruto : 'pt-BR'
  const chave = idioma === 'pt-BR' ? 'pt' : idioma

  // Regra determinística (spec 3.2): ULTRA > ADVANCED > START.
  const tipo = pick(b.tipo, 100)
  const outro = pick(b.outroTipo, 500).toLowerCase()
  const produtos = pick(b.produtosFaixa, 50)
  const extras = arr(b.extras, 20)
  const secoes = arr(b.secoes, 30)
  const objetivo = pick(b.objetivo, 200)
  const estilo = pick(b.estilo, 100)
  const blog = secoes.includes('Blog') || extras.includes('Blog')
  const elaborado =
    (estilo === 'Elegante e sofisticado' || estilo === 'Ousado e impactante') && secoes.length >= 5
  let rec = 'start'
  if (
    tipo === 'Sistema/Painel' ||
    extras.includes('Área administrativa') ||
    produtos === 'Mais de 500' ||
    objetivo.indexOf('Automatizar') === 0 ||
    /sistema|painel|dashboard|automa|integra|erp|crm/.test(outro)
  ) {
    rec = 'ultra'
  } else if (produtos === '100 a 500') {
    rec = 'advanced'
  } else if (
    tipo === 'Loja virtual' &&
    (produtos === '' || produtos === 'Até 20' || produtos === '20 a 100') &&
    !blog
  ) {
    rec = 'start'
  } else if (blog || elaborado || extras.length >= 3) {
    rec = 'advanced'
  }

  const t = TEXTOS[chave]
  let justificativa = t[rec]
  const esc = SLUGS.includes(pick(b.pacoteEscolhido, 20)) ? pick(b.pacoteEscolhido, 20) : ''
  const upgradeDe = esc && RANK[esc] < RANK[rec] ? esc : null
  if (upgradeDe) {
    justificativa +=
      ' ' +
      t.upgrade.replace('{rec}', rec.toUpperCase()).replace(/\{esc\}/g, upgradeDe.toUpperCase())
  }
  return e.json(200, {
    pacote_recomendado: rec,
    justificativa: justificativa,
    upgrade_de: upgradeDe,
    valores_dentro_faixa: !upgradeDe,
    caso_especial: rec === 'ultra',
  })
})

routerAdd('POST', '/backend/v1/briefing-comercial', (e) => {
  const MERCADOS = ['br', 'eu']
  const SLUGS = ['start', 'advanced', 'ultra']
  const RANK = { start: 1, advanced: 2, ultra: 3 }
  const MAX_BYTES = 20000
  const TEXTOS = {
    pt: {
      start: 'Seu projeto é um site enxuto e objetivo. Recomendamos o START.',
      advanced:
        'Seu projeto pede design mais elaborado, mais seções ou integrações. Recomendamos o ADVANCED.',
      ultra:
        'Seu projeto envolve sistema, área administrativa, automações ou grande catálogo. Recomendamos o ULTRA, com proposta personalizada do nosso time.',
      upgrade:
        'Para o escopo que você descreveu, o pacote {rec} atende melhor do que o {esc} escolhido. Você pode seguir com {esc}, mas vale considerar o upgrade.',
    },
    en: {
      start: 'Your project is a lean, focused website. We recommend START.',
      advanced:
        'Your project calls for a more elaborate design, more sections or integrations. We recommend ADVANCED.',
      ultra:
        'Your project involves a system, admin area, automations or a large catalogue. We recommend ULTRA, with a tailored proposal from our team.',
      upgrade:
        'For the scope you described, the {rec} package fits better than the {esc} you chose. You can continue with {esc}, but consider the upgrade.',
    },
    es: {
      start: 'Tu proyecto es un sitio web sencillo y enfocado. Recomendamos el START.',
      advanced:
        'Tu proyecto pide un diseño más elaborado, más secciones o integraciones. Recomendamos el ADVANCED.',
      ultra:
        'Tu proyecto implica un sistema, panel de administración, automatizaciones o un catálogo grande. Recomendamos el ULTRA, con una propuesta personalizada de nuestro equipo.',
      upgrade:
        'Para el alcance que describiste, el paquete {rec} encaja mejor que el {esc} elegido. Puedes continuar con {esc}, pero vale la pena considerar la mejora.',
    },
  }
  const ROT = {
    pt: {
      titulo: '🧾 *Novo Briefing de Site*',
      mercado: 'Mercado',
      tipo: 'Tipo de site',
      descricao: 'Descrição',
      produtos: 'Quantidade de produtos',
      pagamentos: 'Meios de pagamento',
      categorias: 'Categorias do cardápio',
      delivery: 'Delivery',
      ramo: 'Ramo',
      negocio: 'Nome do negócio',
      objetivo: 'Objetivo principal',
      secoes: 'Estrutura (seções)',
      estilo: 'Estilo visual',
      paleta: 'Paleta de cores',
      materiais: 'Conteúdo que já possui',
      extras: 'Funcionalidades extras',
      prazo: 'Prazo desejado',
      pacote: 'Pacote escolhido',
      recomendacao: 'Recomendação da IA',
      investimento: 'Investimento estimado',
      manutencao: 'Interesse em manutenção',
      cliente: '👤 *Cliente*',
      nome: 'Nome',
      whatsapp: 'WhatsApp',
      email: 'E-mail',
      nao_informado: 'Não informado',
      nenhum: 'Nenhum',
      sim: 'Sim',
      nao: 'Não',
      br: 'Brasil',
      eu: 'Europa',
      caso_especial: 'Proposta personalizada (caso especial)',
    },
    en: {
      titulo: '🧾 *New Website Briefing*',
      mercado: 'Market',
      tipo: 'Website type',
      descricao: 'Description',
      produtos: 'Number of products',
      pagamentos: 'Payment methods',
      categorias: 'Menu categories',
      delivery: 'Delivery',
      ramo: 'Industry',
      negocio: 'Business name',
      objetivo: 'Main goal',
      secoes: 'Structure (sections)',
      estilo: 'Visual style',
      paleta: 'Colour palette',
      materiais: 'Content already available',
      extras: 'Extra features',
      prazo: 'Desired deadline',
      pacote: 'Chosen package',
      recomendacao: 'AI recommendation',
      investimento: 'Estimated investment',
      manutencao: 'Interest in maintenance',
      cliente: '👤 *Client*',
      nome: 'Name',
      whatsapp: 'WhatsApp',
      email: 'E-mail',
      nao_informado: 'Not informed',
      nenhum: 'None',
      sim: 'Yes',
      nao: 'No',
      br: 'Brazil',
      eu: 'Europe',
      caso_especial: 'Tailored proposal (special case)',
    },
    es: {
      titulo: '🧾 *Nuevo Briefing de Sitio Web*',
      mercado: 'Mercado',
      tipo: 'Tipo de sitio web',
      descricao: 'Descripción',
      produtos: 'Cantidad de productos',
      pagamentos: 'Medios de pago',
      categorias: 'Categorías del menú',
      delivery: 'Delivery',
      ramo: 'Rubro',
      negocio: 'Nombre del negocio',
      objetivo: 'Objetivo principal',
      secoes: 'Estructura (secciones)',
      estilo: 'Estilo visual',
      paleta: 'Paleta de colores',
      materiais: 'Contenido ya disponible',
      extras: 'Funcionalidades extra',
      prazo: 'Plazo deseado',
      pacote: 'Paquete elegido',
      recomendacao: 'Recomendación de la IA',
      investimento: 'Inversión estimada',
      manutencao: 'Interés en mantenimiento',
      cliente: '👤 *Cliente*',
      nome: 'Nombre',
      whatsapp: 'WhatsApp',
      email: 'Correo electrónico',
      nao_informado: 'No informado',
      nenhum: 'Ninguno',
      sim: 'Sí',
      nao: 'No',
      br: 'Brasil',
      eu: 'Europa',
      caso_especial: 'Propuesta personalizada (caso especial)',
    },
  }
  const pick = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
  const arr = (v, max) => {
    if (!Array.isArray(v)) return []
    return v
      .filter((x) => typeof x === 'string')
      .slice(0, max)
      .map((x) => x.slice(0, 120))
  }
  const pacoteDoMercado = (mercado, slug) => {
    try {
      const r = $app.findRecordsByFilter(
        'pacotes',
        'mercado = {:m} && slug = {:s} && ativo = true',
        '',
        1,
        0,
        { m: mercado, s: slug },
      )
      return r && r.length ? r[0] : null
    } catch (_) {
      return null
    }
  }

  const body = e.requestInfo().body || {}
  if (JSON.stringify(body).length > MAX_BYTES) {
    return e.json(413, { error: 'payload_muito_grande' })
  }
  const mercado = pick(body.mercado, 5)
  if (!MERCADOS.includes(mercado)) return e.json(400, { error: 'mercado_invalido' })
  const b = body.briefing
  if (!b || typeof b !== 'object') return e.json(400, { error: 'briefing_invalido' })
  const IDIOMAS = ['pt-BR', 'en', 'es']
  const idiomaBruto = pick(b.idioma, 10)
  const idioma = IDIOMAS.includes(idiomaBruto) ? idiomaBruto : 'pt-BR'
  const chave = idioma === 'pt-BR' ? 'pt' : idioma

  // Regra determinística (mesma do recomendar-pacote).
  const tipo = pick(b.tipo, 100)
  const outro = pick(b.outroTipo, 500).toLowerCase()
  const produtos = pick(b.produtosFaixa, 50)
  const extras = arr(b.extras, 20)
  const secoes = arr(b.secoes, 30)
  const objetivo = pick(b.objetivo, 200)
  const estilo = pick(b.estilo, 100)
  const blog = secoes.includes('Blog') || extras.includes('Blog')
  const elaborado =
    (estilo === 'Elegante e sofisticado' || estilo === 'Ousado e impactante') && secoes.length >= 5
  let rec = 'start'
  if (
    tipo === 'Sistema/Painel' ||
    extras.includes('Área administrativa') ||
    produtos === 'Mais de 500' ||
    objetivo.indexOf('Automatizar') === 0 ||
    /sistema|painel|dashboard|automa|integra|erp|crm/.test(outro)
  ) {
    rec = 'ultra'
  } else if (produtos === '100 a 500') {
    rec = 'advanced'
  } else if (
    tipo === 'Loja virtual' &&
    (produtos === '' || produtos === 'Até 20' || produtos === '20 a 100') &&
    !blog
  ) {
    rec = 'start'
  } else if (blog || elaborado || extras.length >= 3) {
    rec = 'advanced'
  }

  const t = TEXTOS[chave]
  const L = ROT[chave]
  const esc = SLUGS.includes(pick(b.pacoteEscolhido, 20)) ? pick(b.pacoteEscolhido, 20) : ''
  const upgradeDe = esc && RANK[esc] < RANK[rec] ? esc : null
  let texto = t[rec]
  if (upgradeDe) {
    texto +=
      ' ' +
      t.upgrade.replace('{rec}', rec.toUpperCase()).replace(/\{esc\}/g, upgradeDe.toUpperCase())
  }
  const casoEspecial = rec === 'ultra'

  // Preço snapshot: lido da coleção pacotes (nunca do cliente, nunca convertido).
  const pkgEscolhido = esc ? pacoteDoMercado(mercado, esc) : null
  const investimentoEstimado = pkgEscolhido ? pkgEscolhido.getString('preco_exibicao') : ''
  const pkgRecomendado = pacoteDoMercado(mercado, rec)
  const nomeRecomendado = pkgRecomendado ? pkgRecomendado.getString('nome') : rec.toUpperCase()
  const nomeEscolhido = pkgEscolhido ? pkgEscolhido.getString('nome') : ''
  const investimento = pick(b.investimento, 200) || investimentoEstimado || '—'
  const emailBruto = pick(b.email, 200)
  const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailBruto) ? emailBruto : ''
  const manutencao = pick(b.interesseManutencao, 5)
  const interesseManutencao = manutencao === 'sim' || manutencao === 'nao' ? manutencao : ''

  // Mensagem do WhatsApp montada no servidor, no idioma escolhido pelo visitante.
  const linhas = [L.titulo, '']
  linhas.push(`*${L.mercado}:* ${L[mercado]}`)
  linhas.push(`*${L.tipo}:* ${tipo}`)
  if (tipo === 'Outro' && pick(b.outroTipo, 500)) {
    linhas.push(`*${L.descricao}:* ${pick(b.outroTipo, 500)}`)
  }
  if (tipo === 'Loja virtual') {
    if (produtos) linhas.push(`*${L.produtos}:* ${produtos}`)
    const pag = arr(b.meiosPagamento, 20)
    if (pag.length) linhas.push(`*${L.pagamentos}:* ${pag.join(', ')}`)
  }
  if (tipo === 'Cardápio digital') {
    const cat = arr(b.categoriasCardapio, 20)
    if (cat.length) linhas.push(`*${L.categorias}:* ${cat.join(', ')}`)
    const del = pick(b.delivery, 20)
    if (del) {
      const entrega = arr(b.entrega, 10)
      linhas.push(
        `*${L.delivery}:* ${del}${del === 'Sim' && entrega.length ? ` (${entrega.join(', ')})` : ''}`,
      )
    }
  }
  linhas.push(`*${L.ramo}:* ${pick(b.ramo, 100)}`)
  linhas.push(`*${L.negocio}:* ${pick(b.negocio, 200)}`)
  linhas.push(`*${L.objetivo}:* ${objetivo}`)
  linhas.push(`*${L.secoes}:* ${secoes.length ? secoes.join(', ') : L.nao_informado}`)
  linhas.push(`*${L.estilo}:* ${estilo}`)
  linhas.push(`*${L.paleta}:* ${pick(b.paleta, 100)}`)
  const materiais = arr(b.conteudo, 20)
  linhas.push(`*${L.materiais}:* ${materiais.length ? materiais.join(', ') : L.nenhum}`)
  linhas.push(`*${L.extras}:* ${extras.length ? extras.join(', ') : L.nenhum}`)
  linhas.push(`*${L.prazo}:* ${pick(b.prazo, 100)}`)
  linhas.push(`*${L.pacote}:* ${nomeEscolhido || L.nao_informado}`)
  linhas.push(`*${L.recomendacao}:* ${nomeRecomendado}`)
  linhas.push(`*${L.investimento}:* ${investimentoEstimado || investimento}`)
  if (interesseManutencao) {
    linhas.push(`*${L.manutencao}:* ${interesseManutencao === 'sim' ? L.sim : L.nao}`)
  }
  if (casoEspecial) linhas.push(`*${L.caso_especial}*`)
  linhas.push('')
  linhas.push(L.cliente)
  linhas.push(`*${L.nome}:* ${pick(b.nome, 200)}`)
  linhas.push(`*${L.whatsapp}:* ${pick(b.whatsapp, 40)}`)
  if (email) linhas.push(`*${L.email}:* ${email}`)
  const mensagem = linhas.join('\n')

  try {
    const col = $app.findCollectionByNameOrId('briefings')
    const rec2 = new Record(col)
    rec2.set('mercado', mercado)
    rec2.set('idioma', idioma)
    rec2.set('tipo', tipo)
    rec2.set('outro_tipo', pick(b.outroTipo, 500))
    rec2.set('ramo', pick(b.ramo, 100))
    rec2.set('negocio', pick(b.negocio, 200))
    rec2.set('objetivo', objetivo)
    rec2.set('secoes', secoes)
    rec2.set('estilo', estilo)
    rec2.set('paleta', pick(b.paleta, 100))
    rec2.set('conteudo', materiais)
    rec2.set('extras', extras)
    rec2.set('produtos_faixa', produtos)
    rec2.set('meios_pagamento', arr(b.meiosPagamento, 20))
    rec2.set('categorias_cardapio', arr(b.categoriasCardapio, 20))
    rec2.set('delivery', pick(b.delivery, 20))
    rec2.set('entrega', arr(b.entrega, 10))
    rec2.set('prazo', pick(b.prazo, 100))
    rec2.set('investimento', investimento)
    rec2.set('nome', pick(b.nome, 200))
    rec2.set('whatsapp', pick(b.whatsapp, 40))
    rec2.set('email', email)
    rec2.set('pacote_escolhido', esc)
    rec2.set('pacote_recomendado', rec)
    rec2.set('justificativa_ia', texto)
    rec2.set('investimento_estimado', investimentoEstimado)
    rec2.set('caso_especial', casoEspecial)
    rec2.set('interesse_manutencao', interesseManutencao)
    rec2.set('versao_form', 2)
    $app.save(rec2)

    return e.json(200, {
      id: rec2.id,
      mensagem: mensagem,
      pacote_recomendado: rec,
      justificativa: texto,
      caso_especial: casoEspecial,
      investimento_estimado: investimentoEstimado,
    })
  } catch (err) {
    console.error('briefing-comercial: falha ao gravar', String(err))
    return e.json(400, { error: 'falha_ao_salvar' })
  }
})
