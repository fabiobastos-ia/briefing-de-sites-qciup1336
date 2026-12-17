// Endpoints comerciais do briefing Orvy Lab.
// - POST /backend/v1/recomendar-pacote : recomendação determinística (sem preço).
// - POST /backend/v1/briefing-comercial : valida, grava o briefing e devolve a mensagem do WhatsApp.
// - onRecordAfterCreateSuccess(briefings): intake do CREATE direto (multipart com imagens).
// Preços e prazos vêm SEMPRE da coleção `pacotes` (nunca são decididos aqui nem no frontend).
// Regra do JSVM: cada callback é autocontido (sem helpers de topo), por isso a lógica está inline.
//
// Intake no create: o front (Rodada 2.5) grava o briefing com POST público direto
// na coleção `briefings` (multipart com as imagens em "referencias"), porque o
// campo file só grava num create público — a rota /briefing-comercial não é
// acionada nesse caminho. Este hook cobre o buraco: todo create com sync_status
// vazio é enriquecido e enviado ao ORVY aqui, degradando sem bloquear o cliente.
// Sem recursão: os registros processados por AQUI MESMO (e pela rota) gravam
// sync_status não vazio, e o gate do evento só processa sync_status vazio.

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
  // VALORES: tradução dos valores gravados (chaves em pt) para a mensagem do WhatsApp.
  // Chaves espelham os dicionários EN/ES de src/lib/i18n.ts; valor não mapeado vai como está.
  const VALORES_EN = {
    // Tipos de site
    Institucional: 'Corporate',
    'Loja virtual': 'Online store',
    'Landing page': 'Landing page',
    Portfólio: 'Portfolio',
    'Cardápio digital': 'Digital menu',
    'Sistema/Painel': 'System/Dashboard',
    Outro: 'Other',
    // Faixas de produtos
    'Até 20': 'Up to 20',
    '20 a 100': '20 to 100',
    '100 a 500': '100 to 500',
    'Mais de 500': 'More than 500',
    // Meios de pagamento
    Pix: 'Pix',
    'Cartão de crédito': 'Credit card',
    Boleto: 'Boleto',
    'Mercado Pago / PagSeguro': 'Mercado Pago / PagSeguro',
    'Link de pagamento': 'Payment link',
    'Ainda não sei': "Don't know yet",
    // Categorias do cardápio
    Entradas: 'Starters',
    'Pratos principais': 'Main dishes',
    'Hambúrgueres/Pizzas': 'Burgers/Pizzas',
    Bebidas: 'Drinks',
    Sobremesas: 'Desserts',
    'Combos e promoções': 'Combos and promotions',
    Outros: 'Others',
    // Delivery e entregas
    Sim: 'Yes',
    Não: 'No',
    'Pelo WhatsApp': 'Via WhatsApp',
    'Pelo site': 'Via website',
    'Por telefone': 'By phone',
    // Ramos
    Alimentação: 'Food',
    'Beleza e estética': 'Beauty and aesthetics',
    Saúde: 'Health',
    Moda: 'Fashion',
    Serviços: 'Services',
    Educação: 'Education',
    Tecnologia: 'Technology',
    Construção: 'Construction',
    Automotivo: 'Automotive',
    // Objetivos
    'Vender mais': 'Sell more',
    'Atrair novos clientes': 'Attract new customers',
    'Passar credibilidade': 'Build credibility',
    'Mostrar meus trabalhos': 'Showcase my work',
    'Receber orçamentos e contatos': 'Receive quotes and contacts',
    'Automatizar pedidos/agendamentos': 'Automate orders/bookings',
    // Seções
    Home: 'Home',
    'Sobre nós': 'About us',
    Equipe: 'Team',
    Depoimentos: 'Testimonials',
    Galeria: 'Gallery',
    Blog: 'Blog',
    FAQ: 'FAQ',
    Contato: 'Contact',
    'Vitrine/Catálogo': 'Showcase/Catalogue',
    'Página de produto': 'Product page',
    Carrinho: 'Cart',
    Checkout: 'Checkout',
    'Cupons e promoções': 'Coupons and promotions',
    'Rastreio de pedido': 'Order tracking',
    Hero: 'Hero',
    Benefícios: 'Benefits',
    'Prova social': 'Social proof',
    'Oferta/Preços': 'Offer/Prices',
    'Formulário de contato': 'Contact form',
    Início: 'Start',
    Sobre: 'About',
    Projetos: 'Projects',
    'Destaques do dia': "Today's highlights",
    'Cardápio completo': 'Full menu',
    Avaliações: 'Reviews',
    'Contato/WhatsApp': 'Contact/WhatsApp',
    Login: 'Login',
    Dashboard: 'Dashboard',
    'Módulos personalizados': 'Custom modules',
    Relatórios: 'Reports',
    Configurações: 'Settings',
    // Estilos
    'Moderno e minimalista': 'Modern and minimalist',
    'Elegante e sofisticado': 'Elegant and sophisticated',
    'Divertido e colorido': 'Fun and colourful',
    'Corporativo e confiável': 'Corporate and trustworthy',
    'Ousado e impactante': 'Bold and striking',
    'Clássico e aconchegante': 'Classic and cosy',
    // Paletas
    'Neon noturno': 'Neon night',
    Oceano: 'Ocean',
    Terracota: 'Terracotta',
    Floresta: 'Forest',
    'Minimal preto e branco': 'Minimal black and white',
    'Dourado royal': 'Royal gold',
    // Materiais
    Logo: 'Logo',
    'Fotos dos produtos/serviços': 'Photos of products/services',
    'Textos prontos': 'Ready texts',
    'Domínio próprio': 'Own domain',
    'Perfis nas redes sociais': 'Social media profiles',
    'Ainda não tenho nada': "I don't have anything yet",
    // Extras
    'Pagamentos online': 'Online payments',
    'Área administrativa': 'Admin area',
    // Prazos
    'Urgente (até 2 semanas)': 'Urgent (within 2 weeks)',
    'Em 1 mês': 'In 1 month',
    'Em 2 a 3 meses': 'In 2 to 3 months',
    'Sem pressa': 'No rush',
  }
  const VALORES_ES = {
    // Tipos de site
    Institucional: 'Corporativo',
    'Loja virtual': 'Tienda online',
    'Landing page': 'Landing page',
    Portfólio: 'Portafolio',
    'Cardápio digital': 'Menú digital',
    'Sistema/Painel': 'Sistema/Panel',
    Outro: 'Otro',
    // Faixas de produtos
    'Até 20': 'Hasta 20',
    '20 a 100': '20 a 100',
    '100 a 500': '100 a 500',
    'Mais de 500': 'Más de 500',
    // Meios de pagamento
    Pix: 'Pix',
    'Cartão de crédito': 'Tarjeta de crédito',
    Boleto: 'Boleto',
    'Mercado Pago / PagSeguro': 'Mercado Pago / PagSeguro',
    'Link de pagamento': 'Enlace de pago',
    'Ainda não sei': 'Aún no lo sé',
    // Categorias do cardápio
    Entradas: 'Entrantes',
    'Pratos principais': 'Platos principales',
    'Hambúrgueres/Pizzas': 'Hamburguesas/Pizzas',
    Bebidas: 'Bebidas',
    Sobremesas: 'Postres',
    'Combos e promoções': 'Combos y promociones',
    Outros: 'Otros',
    // Delivery e entregas
    Sim: 'Sí',
    Não: 'No',
    'Pelo WhatsApp': 'Por WhatsApp',
    'Pelo site': 'Por el sitio web',
    'Por telefone': 'Por teléfono',
    // Ramos
    Alimentação: 'Alimentación',
    'Beleza e estética': 'Belleza y estética',
    Saúde: 'Salud',
    Moda: 'Moda',
    Serviços: 'Servicios',
    Educação: 'Educación',
    Tecnologia: 'Tecnología',
    Construção: 'Construcción',
    Automotivo: 'Automoción',
    // Objetivos
    'Vender mais': 'Vender más',
    'Atrair novos clientes': 'Atraer nuevos clientes',
    'Passar credibilidade': 'Transmitir credibilidad',
    'Mostrar meus trabalhos': 'Mostrar mis trabajos',
    'Receber orçamentos e contatos': 'Recibir presupuestos y contactos',
    'Automatizar pedidos/agendamentos': 'Automatizar pedidos/reservas',
    // Seções
    Home: 'Inicio',
    'Sobre nós': 'Sobre nosotros',
    Equipe: 'Equipo',
    Depoimentos: 'Testimonios',
    Galeria: 'Galería',
    Blog: 'Blog',
    FAQ: 'FAQ',
    Contato: 'Contacto',
    'Vitrine/Catálogo': 'Vitrina/Catálogo',
    'Página de produto': 'Página de producto',
    Carrinho: 'Carrito',
    Checkout: 'Checkout',
    'Cupons e promoções': 'Cupones y promociones',
    'Rastreio de pedido': 'Seguimiento de pedidos',
    Hero: 'Hero',
    Benefícios: 'Beneficios',
    'Prova social': 'Prueba social',
    'Oferta/Preços': 'Oferta/Precios',
    'Formulário de contato': 'Formulario de contacto',
    Início: 'Inicio',
    Sobre: 'Acerca de',
    Projetos: 'Proyectos',
    'Destaques do dia': 'Destacados del día',
    'Cardápio completo': 'Menú completo',
    Avaliações: 'Reseñas',
    'Contato/WhatsApp': 'Contacto/WhatsApp',
    Login: 'Acceso',
    Dashboard: 'Panel',
    'Módulos personalizados': 'Módulos personalizados',
    Relatórios: 'Informes',
    Configurações: 'Configuración',
    // Estilos
    'Moderno e minimalista': 'Moderno y minimalista',
    'Elegante e sofisticado': 'Elegante y sofisticado',
    'Divertido e colorido': 'Divertido y colorido',
    'Corporativo e confiável': 'Corporativo y confiable',
    'Ousado e impactante': 'Audaz e impactante',
    'Clássico e aconchegante': 'Clásico y acogedor',
    // Paletas
    'Neon noturno': 'Neón nocturno',
    Oceano: 'Océano',
    Terracota: 'Terracota',
    Floresta: 'Bosque',
    'Minimal preto e branco': 'Minimalista blanco y negro',
    'Dourado royal': 'Dorado real',
    // Materiais
    Logo: 'Logo',
    'Fotos dos produtos/serviços': 'Fotos de productos/servicios',
    'Textos prontos': 'Textos listos',
    'Domínio próprio': 'Dominio propio',
    'Perfis nas redes sociais': 'Perfiles en redes sociales',
    'Ainda não tenho nada': 'Todavía no tengo nada',
    // Extras
    'Pagamentos online': 'Pagos online',
    'Área administrativa': 'Área administrativa',
    // Prazos
    'Urgente (até 2 semanas)': 'Urgente (hasta 2 semanas)',
    'Em 1 mês': 'En 1 mes',
    'Em 2 a 3 meses': 'En 2 a 3 meses',
    'Sem pressa': 'Sin prisa',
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
  // Tradução dos VALORES gravados (chaves em pt) para o idioma da mensagem.
  const V = chave === 'en' ? VALORES_EN : chave === 'es' ? VALORES_ES : null
  const tv = (v) => (V && V[v] ? V[v] : v)
  const tva = (lista) => lista.map(tv).join(', ')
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
  linhas.push(`*${L.tipo}:* ${tv(tipo)}`)
  if (tipo === 'Outro' && pick(b.outroTipo, 500)) {
    linhas.push(`*${L.descricao}:* ${pick(b.outroTipo, 500)}`)
  }
  if (tipo === 'Loja virtual') {
    if (produtos) linhas.push(`*${L.produtos}:* ${tv(produtos)}`)
    const pag = arr(b.meiosPagamento, 20)
    if (pag.length) linhas.push(`*${L.pagamentos}:* ${tva(pag)}`)
  }
  if (tipo === 'Cardápio digital') {
    const cat = arr(b.categoriasCardapio, 20)
    if (cat.length) linhas.push(`*${L.categorias}:* ${tva(cat)}`)
    const del = pick(b.delivery, 20)
    if (del) {
      const entrega = arr(b.entrega, 10)
      linhas.push(
        `*${L.delivery}:* ${tv(del)}${del === 'Sim' && entrega.length ? ` (${tva(entrega)})` : ''}`,
      )
    }
  }
  linhas.push(`*${L.ramo}:* ${tv(pick(b.ramo, 100))}`)
  linhas.push(`*${L.negocio}:* ${pick(b.negocio, 200)}`)
  linhas.push(`*${L.objetivo}:* ${tv(objetivo)}`)
  linhas.push(`*${L.secoes}:* ${secoes.length ? tva(secoes) : L.nao_informado}`)
  linhas.push(`*${L.estilo}:* ${tv(estilo)}`)
  linhas.push(`*${L.paleta}:* ${tv(pick(b.paleta, 100))}`)
  const materiais = arr(b.conteudo, 20)
  linhas.push(`*${L.materiais}:* ${materiais.length ? tva(materiais) : L.nenhum}`)
  linhas.push(`*${L.extras}:* ${extras.length ? tva(extras) : L.nenhum}`)
  linhas.push(`*${L.prazo}:* ${tv(pick(b.prazo, 100))}`)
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
    rec2.set('sync_status', 'pending')
    $app.save(rec2)

    // Vincula o registro recém-criado aos arquivos já enviados no create
    // multipart público de saveBriefing (o update público é recusado pela
    // coleção — updateRule nula —, então a ligação acontece aqui, no servidor).
    try {
      const recImagens = $app.findFirstRecordByFilter(
        'briefings',
        'id != {:id} && nome = {:nome} && whatsapp = {:wpp}',
        { id: rec2.id, nome: rec2.getString('nome'), wpp: rec2.getString('whatsapp') },
      )
      const imagens = recImagens.getStringSlice('referencias') || []
      if (imagens.length > 0) {
        $app.delete(recImagens)
        rec2.set('referencias', imagens)
        $app.save(rec2)
        console.log(
          'briefing-comercial: ' +
            imagens.length +
            ' imagens de referência vinculadas ao ' +
            rec2.id,
        )
      }
    } catch (_) {
      // Sem registro de imagens órfão: nada a fazer.
    }

    // Envio ao backend ORVY (server-side). Falha grava sync_status failed e não quebra a resposta.
    try {
      const chaveOrvy = $os.getenv('ORVY_INTEGRATION_KEY')
      if (!chaveOrvy) throw new Error('chave_nao_configurada')
      const IDIOMA_ORVY = { 'pt-BR': 'pt', en: 'en', es: 'es' }
      const CAMPOS_ORVY = [
        'tipo',
        'outro_tipo',
        'ramo',
        'negocio',
        'objetivo',
        'secoes',
        'estilo',
        'paleta',
        'conteudo',
        'extras',
        'produtos_faixa',
        'meios_pagamento',
        'categorias_cardapio',
        'delivery',
        'entrega',
        'prazo',
        'investimento',
        'nome',
        'whatsapp',
        'email',
        'pacote_escolhido',
        'pacote_recomendado',
        'justificativa_ia',
        'investimento_estimado',
        'caso_especial',
        'interesse_manutencao',
        'mercado',
      ]
      const payload = {
        origem: 'briefing-site',
        idioma: IDIOMA_ORVY[rec2.getString('idioma')] || 'pt',
        briefing_id: rec2.id,
      }
      for (const c of CAMPOS_ORVY) payload[c] = rec2.get(c)
      // Referências visuais: nomes, quantidade e URLs públicas das imagens
      // gravadas no campo file "referencias" (mesmo formato do WhatsApp).
      const refs = rec2.getStringSlice('referencias') || []
      const baseUrl = ($os.getenv('PB_INSTANCE_URL') || '').replace(/\/+$/, '')
      payload.referencias_visuais = {
        quantidade: refs.length,
        arquivos: refs.map(function (f) {
          return {
            nome: f,
            url: baseUrl + '/api/files/briefings/' + rec2.id + '/' + encodeURIComponent(f),
          }
        }),
      }
      const corpo = JSON.stringify(payload)
      const ts = String(Math.floor(Date.now() / 1000))
      const assinatura = $security.hs256(ts + '.' + corpo, chaveOrvy)
      let res = $http.send({
        url: 'https://site-orvy-lab-791f9.shrd03-1.internal.goskip.dev/backend/v1/briefings/intake',
        method: 'POST',
        body: corpo,
        timeout: 15,
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': rec2.id,
          'X-Orvy-Timestamp': ts,
          'X-Orvy-Signature': assinatura,
        },
      })
      // Se o endpoint do ORVY recusar o campo novo (4xx), reenvia sem
      // referencias_visuais: o envio nunca quebra por causa das imagens.
      if (res.statusCode >= 400 && res.statusCode < 500 && refs.length > 0) {
        console.warn(
          'briefing-comercial: intake recusou referencias_visuais (' +
            res.statusCode +
            '), reenviando sem o campo',
        )
        const payloadSemRefs = {}
        for (const k in payload) if (k !== 'referencias_visuais') payloadSemRefs[k] = payload[k]
        const corpo2 = JSON.stringify(payloadSemRefs)
        const ts2 = String(Math.floor(Date.now() / 1000))
        const assinatura2 = $security.hs256(ts2 + '.' + corpo2, chaveOrvy)
        res = $http.send({
          url: 'https://site-orvy-lab-791f9.shrd03-1.internal.goskip.dev/backend/v1/briefings/intake',
          method: 'POST',
          body: corpo2,
          timeout: 15,
          headers: {
            'Content-Type': 'application/json',
            'Idempotency-Key': rec2.id,
            'X-Orvy-Timestamp': ts2,
            'X-Orvy-Signature': assinatura2,
          },
        })
      }
      const pr = res.json && res.json.protocolo
      if (
        res.statusCode >= 200 &&
        res.statusCode < 300 &&
        typeof pr === 'string' &&
        /^ORV-[A-Z0-9]{6}$/.test(pr)
      ) {
        rec2.set('protocolo', pr)
        rec2.set('sync_status', 'synced')
        rec2.set('sync_error', '')
      } else {
        rec2.set('sync_status', 'failed')
        rec2.set('sync_error', 'orvy_http_' + res.statusCode)
      }
    } catch (errSync) {
      rec2.set('sync_status', 'failed')
      rec2.set('sync_error', String(errSync).slice(0, 300))
    }
    $app.save(rec2)

    return e.json(200, {
      id: rec2.id,
      mensagem: mensagem,
      pacote_recomendado: rec,
      justificativa: texto,
      caso_especial: casoEspecial,
      investimento_estimado: investimentoEstimado,
      protocolo: rec2.getString('protocolo'),
      sync_status: rec2.getString('sync_status'),
    })
  } catch (err) {
    console.error('briefing-comercial: falha ao gravar', String(err))
    return e.json(400, { error: 'falha_ao_salvar' })
  }
})

// INTAKE NO CREATE DIRETO (Rodada 2.5 em diante): o front grava o briefing com
// POST público na coleção `briefings` (multipart com as imagens em "referencias"),
// então a rota /briefing-comercial não é acionada e o envio ao ORVY precisava de
// um gatilho no banco. Regras deste callback:
// - Só processa registros com sync_status VAZIO. Os criados pela própria rota
//   /briefing-comercial chegam com sync_status 'pending' e são ignorados — é
//   também o antídoto contra recursão, junto com o flag interno de reentrada.
// - Erro interno (ex.: banco) NUNCA propaga: o briefing do cliente não é
//   bloqueado pela integração; o resultado real fica em sync_status/sync_error.
// - Envia o payload completo da Rodada 3, incluindo referencias_visuais
//   (quantidade, nomes e URLs públicas das imagens do campo file "referencias").
onRecordAfterCreateSuccess((e) => {
  // e.next() em TODA saída (finally): hooks são uma cadeia desde o v0.23 —
  // sem ele, o realtime dos inscritos nunca roda para o registro criado.
  try {
    processarIntake(e)
  } finally {
    e.next()
  }

  function processarIntake(e) {
    const INTERNAL_FLAG = '_orvy_intake'
    // Flag interno de reentrada: creates feitos por hooks (ex.: mover referências
    // de registros órfãos) chegam com este flag no registro e são pulados.
    if (e.record.get(INTERNAL_FLAG)) return

    const syncStatus = e.record.getString('sync_status') || ''
    if (syncStatus !== '') {
      // Já passou pela rota /briefing-comercial (pending) ou já foi processado.
      return
    }

    const rec = e.record
    console.log('intake-create: processando briefing ' + rec.id + ' (sync_status vazio)')

    // Enriquecimento: mesma regra determinística da rota /briefing-comercial
    // (spec 3.2: ULTRA > ADVANCED > START; lógica inline, callback autocontido).
    const IDIOMAS = ['pt-BR', 'en', 'es']
    const SLUGS = ['start', 'advanced', 'ultra']
    const RANK = { start: 1, advanced: 2, ultra: 3 }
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

    try {
      // Idioma real do visitante gravado no registro (allowlist igual à da rota).
      const idiomaBruto = rec.getString('idioma')
      const idioma = IDIOMAS.includes(idiomaBruto) ? idiomaBruto : 'pt-BR'
      const chave = idioma === 'pt-BR' ? 'pt' : idioma

      const tipo = pick(rec.getString('tipo'), 100)
      const outro = pick(rec.getString('outro_tipo'), 500).toLowerCase()
      const produtos = pick(rec.getString('produtos_faixa'), 50)
      const extras = arr(rec.get('extras'), 20)
      const secoes = arr(rec.get('secoes'), 30)
      const objetivo = pick(rec.getString('objetivo'), 200)
      const estilo = pick(rec.getString('estilo'), 100)
      const blog = secoes.includes('Blog') || extras.includes('Blog')
      const elaborado =
        (estilo === 'Elegante e sofisticado' || estilo === 'Ousado e impactante') &&
        secoes.length >= 5
      let recPacote = 'start'
      if (
        tipo === 'Sistema/Painel' ||
        extras.includes('Área administrativa') ||
        produtos === 'Mais de 500' ||
        objetivo.indexOf('Automatizar') === 0 ||
        /sistema|painel|dashboard|automa|integra|erp|crm/.test(outro)
      ) {
        recPacote = 'ultra'
      } else if (produtos === '100 a 500') {
        recPacote = 'advanced'
      } else if (
        tipo === 'Loja virtual' &&
        (produtos === '' || produtos === 'Até 20' || produtos === '20 a 100') &&
        !blog
      ) {
        recPacote = 'start'
      } else if (blog || elaborado || extras.length >= 3) {
        recPacote = 'advanced'
      }

      const t = TEXTOS[chave]
      let justificativa = t[recPacote]
      const esc = SLUGS.includes(pick(rec.getString('pacote_escolhido'), 20))
        ? pick(rec.getString('pacote_escolhido'), 20)
        : ''
      const upgradeDe = esc && RANK[esc] < RANK[recPacote] ? esc : null
      if (upgradeDe) {
        justificativa +=
          ' ' +
          t.upgrade
            .replace('{rec}', recPacote.toUpperCase())
            .replace(/\{esc\}/g, upgradeDe.toUpperCase())
      }

      const casoEspecial = recPacote === 'ultra'
      // Preço snapshot: lido da coleção pacotes (mesma fonte da rota).
      let investimentoEstimado = ''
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
      const MERCADOS = ['br', 'eu']
      const mercadoBruto = pick(rec.getString('mercado'), 5)
      const mercado = MERCADOS.includes(mercadoBruto) ? mercadoBruto : 'br'
      const pkgEscolhido = esc ? pacoteDoMercado(mercado, esc) : null
      investimentoEstimado = pkgEscolhido ? pkgEscolhido.getString('preco_exibicao') : ''

      rec.set('pacote_recomendado', recPacote)
      rec.set('justificativa_ia', justificativa)
      rec.set('investimento_estimado', investimentoEstimado)
      rec.set('caso_especial', casoEspecial)
      rec.set('versao_form', rec.getInt('versao_form') || 2)
      rec.set('sync_status', 'pending')
      $app.save(rec)

      // Referências órfãs: se o front não conseguiu gravar as imagens no create
      // (falha no multipart), a Rodada 3 deixou um registro de imagens separado;
      // se existir, move os arquivos para o briefing enriquecido.
      try {
        const recImagens = $app.findFirstRecordByFilter(
          'briefings',
          'id != {:id} && nome = {:nome} && whatsapp = {:wpp} && sync_status = ""',
          { id: rec.id, nome: rec.getString('nome'), wpp: rec.getString('whatsapp') },
        )
        const imagens = recImagens.getStringSlice('referencias') || []
        if (imagens.length > 0) {
          recImagens.set(INTERNAL_FLAG, true)
          $app.delete(recImagens)
          rec.set('referencias', imagens)
          $app.save(rec)
          console.log('intake-create: ' + imagens.length + ' imagens órfãs vinculadas ao ' + rec.id)
        }
      } catch (_) {
        // Sem registro de imagens órfã: nada a fazer.
      }

      // Envio ao backend ORVY (server-side). Falha grava sync_status failed e não
      // quebra nada: o briefing do cliente já está gravado e respondido.
      try {
        const chaveOrvy = $os.getenv('ORVY_INTEGRATION_KEY')
        if (!chaveOrvy) throw new Error('chave_nao_configurada')
        const IDIOMA_ORVY = { 'pt-BR': 'pt', en: 'en', es: 'es' }
        const CAMPOS_ORVY = [
          'tipo',
          'outro_tipo',
          'ramo',
          'negocio',
          'objetivo',
          'secoes',
          'estilo',
          'paleta',
          'conteudo',
          'extras',
          'produtos_faixa',
          'meios_pagamento',
          'categorias_cardapio',
          'delivery',
          'entrega',
          'prazo',
          'investimento',
          'nome',
          'whatsapp',
          'email',
          'pacote_escolhido',
          'pacote_recomendado',
          'justificativa_ia',
          'investimento_estimado',
          'caso_especial',
          'interesse_manutencao',
          'mercado',
        ]
        const payload = {
          origem: 'briefing-site',
          idioma: IDIOMA_ORVY[rec.getString('idioma')] || 'pt',
          briefing_id: rec.id,
        }
        for (const c of CAMPOS_ORVY) payload[c] = rec.get(c)
        // Referências visuais: nomes, quantidade e URLs públicas das imagens
        // gravadas no campo file "referencias".
        const refs = rec.getStringSlice('referencias') || []
        const baseUrl = ($os.getenv('PB_INSTANCE_URL') || '').replace(/\/+$/, '')
        payload.referencias_visuais = {
          quantidade: refs.length,
          arquivos: refs.map(function (f) {
            return {
              nome: f,
              url: baseUrl + '/api/files/briefings/' + rec.id + '/' + encodeURIComponent(f),
            }
          }),
        }
        console.log(
          'intake-create: intake payload com ' + refs.length + ' referência(s) visual(is)',
        )
        const corpo = JSON.stringify(payload)
        const ts = String(Math.floor(Date.now() / 1000))
        const assinatura = $security.hs256(ts + '.' + corpo, chaveOrvy)
        let res = $http.send({
          url: 'https://site-orvy-lab-791f9.shrd03-1.internal.goskip.dev/backend/v1/briefings/intake',
          method: 'POST',
          body: corpo,
          timeout: 15,
          headers: {
            'Content-Type': 'application/json',
            'Idempotency-Key': rec.id,
            'X-Orvy-Timestamp': ts,
            'X-Orvy-Signature': assinatura,
          },
        })
        // Se o endpoint do ORVY recusar o campo novo (4xx), reenvia sem
        // referencias_visuais: o envio nunca quebra por causa das imagens.
        if (res.statusCode >= 400 && res.statusCode < 500 && refs.length > 0) {
          console.warn(
            'intake-create: intake recusou referencias_visuais (' +
              res.statusCode +
              '), reenviando sem o campo',
          )
          const payloadSemRefs = {}
          for (const k in payload) if (k !== 'referencias_visuais') payloadSemRefs[k] = payload[k]
          const corpo2 = JSON.stringify(payloadSemRefs)
          const ts2 = String(Math.floor(Date.now() / 1000))
          const assinatura2 = $security.hs256(ts2 + '.' + corpo2, chaveOrvy)
          res = $http.send({
            url: 'https://site-orvy-lab-791f9.shrd03-1.internal.goskip.dev/backend/v1/briefings/intake',
            method: 'POST',
            body: corpo2,
            timeout: 15,
            headers: {
              'Content-Type': 'application/json',
              'Idempotency-Key': rec.id,
              'X-Orvy-Timestamp': ts2,
              'X-Orvy-Signature': assinatura2,
            },
          })
        }
        const pr = res.json && res.json.protocolo
        if (
          res.statusCode >= 200 &&
          res.statusCode < 300 &&
          typeof pr === 'string' &&
          /^ORV-[A-Z0-9]{6}$/.test(pr)
        ) {
          rec.set('protocolo', pr)
          rec.set('sync_status', 'synced')
          rec.set('sync_error', '')
        } else {
          rec.set('sync_status', 'failed')
          rec.set('sync_error', 'orvy_http_' + res.statusCode)
        }
      } catch (errSync) {
        rec.set('sync_status', 'failed')
        rec.set('sync_error', String(errSync).slice(0, 300))
      }
      $app.save(rec)
    } catch (errHook) {
      // Degraduação: o briefing do cliente NUNCA é bloqueado pela integração.
      console.error('intake-create: falha no enriquecimento', String(errHook))
      try {
        rec.set('sync_status', 'failed')
        rec.set('sync_error', ('enriquecimento: ' + String(errHook)).slice(0, 300))
        $app.save(rec)
      } catch (_) {
        // Nada mais a fazer — o registro já está gravado para o cliente.
      }
    }
  }
}, 'briefings')

// Reenvio ao ORVY de um briefing já gravado (mesma Idempotency-Key = id do registro local).
routerAdd(
  'POST',
  '/backend/v1/briefing-sincronizar',
  (e) => {
    const body = e.requestInfo().body || {}
    const id = typeof body.id === 'string' ? body.id.slice(0, 20) : ''
    let rec2 = null
    try {
      rec2 = $app.findRecordById('briefings', id)
    } catch (_) {
      rec2 = null
    }
    if (!rec2) return e.json(404, { error: 'nao_encontrado' })
    if (rec2.getString('sync_status') === 'synced') {
      return e.json(200, { sync_status: 'synced', protocolo: rec2.getString('protocolo') })
    }

    try {
      const chaveOrvy = $os.getenv('ORVY_INTEGRATION_KEY')
      if (!chaveOrvy) throw new Error('chave_nao_configurada')
      const IDIOMA_ORVY = { 'pt-BR': 'pt', en: 'en', es: 'es' }
      const CAMPOS_ORVY = [
        'tipo',
        'outro_tipo',
        'ramo',
        'negocio',
        'objetivo',
        'secoes',
        'estilo',
        'paleta',
        'conteudo',
        'extras',
        'produtos_faixa',
        'meios_pagamento',
        'categorias_cardapio',
        'delivery',
        'entrega',
        'prazo',
        'investimento',
        'nome',
        'whatsapp',
        'email',
        'pacote_escolhido',
        'pacote_recomendado',
        'justificativa_ia',
        'investimento_estimado',
        'caso_especial',
        'interesse_manutencao',
        'mercado',
      ]
      const payload = {
        origem: 'briefing-site',
        idioma: IDIOMA_ORVY[rec2.getString('idioma')] || 'pt',
        briefing_id: rec2.id,
      }
      for (const c of CAMPOS_ORVY) payload[c] = rec2.get(c)
      // Referências visuais: nomes, quantidade e URLs públicas das imagens
      // gravadas no campo file "referencias" (mesmo formato do WhatsApp).
      const refs = rec2.getStringSlice('referencias') || []
      const baseUrl = ($os.getenv('PB_INSTANCE_URL') || '').replace(/\/+$/, '')
      payload.referencias_visuais = {
        quantidade: refs.length,
        arquivos: refs.map(function (f) {
          return {
            nome: f,
            url: baseUrl + '/api/files/briefings/' + rec2.id + '/' + encodeURIComponent(f),
          }
        }),
      }
      console.log(
        'briefing-sincronizar: intake payload com ' + refs.length + ' referência(s) visual(is)',
      )
      const corpo = JSON.stringify(payload)
      const ts = String(Math.floor(Date.now() / 1000))
      const assinatura = $security.hs256(ts + '.' + corpo, chaveOrvy)
      let res = $http.send({
        url: 'https://site-orvy-lab-791f9.shrd03-1.internal.goskip.dev/backend/v1/briefings/intake',
        method: 'POST',
        body: corpo,
        timeout: 15,
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': rec2.id,
          'X-Orvy-Timestamp': ts,
          'X-Orvy-Signature': assinatura,
        },
      })
      // Se o endpoint do ORVY recusar o campo novo (4xx), reenvia sem
      // referencias_visuais: o envio nunca quebra por causa das imagens.
      if (res.statusCode >= 400 && res.statusCode < 500 && refs.length > 0) {
        console.warn(
          'briefing-sincronizar: intake recusou referencias_visuais (' +
            res.statusCode +
            '), reenviando sem o campo',
        )
        const payloadSemRefs = {}
        for (const k in payload) if (k !== 'referencias_visuais') payloadSemRefs[k] = payload[k]
        const corpo2 = JSON.stringify(payloadSemRefs)
        const ts2 = String(Math.floor(Date.now() / 1000))
        const assinatura2 = $security.hs256(ts2 + '.' + corpo2, chaveOrvy)
        res = $http.send({
          url: 'https://site-orvy-lab-791f9.shrd03-1.internal.goskip.dev/backend/v1/briefings/intake',
          method: 'POST',
          body: corpo2,
          timeout: 15,
          headers: {
            'Content-Type': 'application/json',
            'Idempotency-Key': rec2.id,
            'X-Orvy-Timestamp': ts2,
            'X-Orvy-Signature': assinatura2,
          },
        })
      }
      const pr = res.json && res.json.protocolo
      if (
        res.statusCode >= 200 &&
        res.statusCode < 300 &&
        typeof pr === 'string' &&
        /^ORV-[A-Z0-9]{6}$/.test(pr)
      ) {
        rec2.set('protocolo', pr)
        rec2.set('sync_status', 'synced')
        rec2.set('sync_error', '')
      } else {
        rec2.set('sync_status', 'failed')
        rec2.set('sync_error', 'orvy_http_' + res.statusCode)
      }
    } catch (errSync) {
      rec2.set('sync_status', 'failed')
      rec2.set('sync_error', String(errSync).slice(0, 300))
    }
    $app.save(rec2)

    return e.json(200, {
      sync_status: rec2.getString('sync_status'),
      protocolo: rec2.getString('protocolo'),
      sync_error: rec2.getString('sync_error'),
    })
  },
  $apis.requireAuth(),
)
