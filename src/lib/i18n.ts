// Dicionário simples pt-BR / en / es. A chave é o próprio texto em português:
// se não houver tradução, o texto original é exibido.
// O idioma é escolha explícita do visitante e é independente do mercado
// (mercado define moeda e pacotes: br→R$, eu→€).
export type Locale = 'pt-BR' | 'en' | 'es'

export const LOCALES: Locale[] = ['pt-BR', 'en', 'es']

/** Detecta o idioma pelo navegador: pt→pt-BR, es→es, senão en. */
export function detectarLocale(): Locale {
  try {
    const langs = navigator.languages?.length ? navigator.languages : [navigator.language]
    for (const raw of langs) {
      const l = (raw || '').toLowerCase()
      if (l.startsWith('pt')) return 'pt-BR'
      if (l.startsWith('es')) return 'es'
      if (l.startsWith('en')) return 'en'
    }
  } catch {
    /* intentionally ignored */
  }
  return 'en'
}

export function isLocale(v: unknown): v is Locale {
  return v === 'pt-BR' || v === 'en' || v === 'es'
}

const EN: Record<string, string> = {
  // Navegação e geral
  Continuar: 'Continue',
  Voltar: 'Back',
  'Voltar ao Resumo': 'Back to summary',
  'Etapa 1 de': 'Step 1 of',
  Etapa: 'Step',
  de: 'of',
  'Briefing de Criação': 'Creative brief',
  'Etapas do briefing': 'Briefing steps',
  'Pular para o conteúdo': 'Skip to content',
  'Falar conosco no WhatsApp (abre em nova aba)': 'Talk to us on WhatsApp (opens in a new tab)',
  'Todos os direitos reservados': 'All rights reserved',
  Idioma: 'Language',
  'Escolha o idioma da interface': 'Choose the interface language',
  'Detectamos o idioma do seu navegador. Você pode trocar quando quiser.':
    'We detected your browser language. You can change it anytime.',
  // Mercado
  Mercado: 'Market',
  Brasil: 'Brazil',
  Europa: 'Europe',
  'Em qual mercado o seu negócio está?': 'In which market is your business?',
  'Valores em reais (R$) para negócios no Brasil.':
    'Amounts in reais (R$) for businesses in Brazil.',
  'Valores em euros (€) para negócios na Europa.': 'Amounts in euros (€) for businesses in Europe.',
  'Europa (€)': 'Europe (€)',
  'Brasil (R$)': 'Brazil (R$)',
  'Detectamos que você provavelmente está no mercado {mercado}. Confirme ou escolha o outro mercado.':
    'We detected you are probably in the {mercado} market. Confirm or choose the other market.',
  'Escolha o mercado para ver os valores da sua região.':
    'Choose the market to see the prices for your region.',
  // Tipo de site
  'Qual o tipo de site que você precisa?': 'What type of website do you need?',
  'Escolha a opção que melhor descreve o seu projeto. As etapas seguintes vão se adaptar a essa escolha.':
    'Choose the option that best describes your project. The next steps will adapt to your choice.',
  'Descreva brevemente o que você precisa': 'Briefly describe what you need',
  'Ex: Plataforma para reserva de salas e agendamentos...':
    'E.g.: Platform for room booking and scheduling...',
  Institucional: 'Corporate',
  'Loja virtual': 'Online store',
  'Landing page': 'Landing page',
  Portfólio: 'Portfolio',
  'Cardápio digital': 'Digital menu',
  'Sistema/Painel': 'System/Dashboard',
  Outro: 'Other',
  'Apresentação profissional da sua empresa, serviços e história.':
    'Professional presentation of your company, services and story.',
  'Venda produtos online com catálogo, carrinho e pagamentos.':
    'Sell products online with catalogue, cart and payments.',
  'Página única focada em converter visitantes em leads ou vendas.':
    'Single page focused on turning visitors into leads or sales.',
  'Destaque seus trabalhos, fotos e projetos de forma elegante.':
    'Showcase your work, photos and projects elegantly.',
  'Cardápio online com categorias, preços e pedidos via WhatsApp.':
    'Online menu with categories, prices and orders via WhatsApp.',
  'Painel administrativo, área de membros ou sistema sob medida.':
    'Admin panel, members area or custom system.',
  'Ideia personalizada ou necessidade diferente das opções acima.':
    'Custom idea or a need different from the options above.',
  // Loja
  'Detalhes da Loja': 'Store details',
  'Sobre a sua Loja Virtual': 'About your online store',
  'Essas informações nos ajudam a dimensionar a melhor plataforma de e-commerce para você.':
    'This information helps us size the best e-commerce platform for you.',
  '1. Quantidade estimada de produtos': '1. Estimated number of products',
  '2. Meios de pagamento desejados': '2. Desired payment methods',
  '(multi-seleção)': '(multiple choice)',
  Pix: 'Pix',
  'Cartão de crédito': 'Credit card',
  Boleto: 'Boleto',
  'Mercado Pago / PagSeguro': 'Mercado Pago / PagSeguro',
  'Link de pagamento': 'Payment link',
  'Ainda não sei': "Don't know yet",
  // Cardápio
  'Detalhes do Cardápio': 'Menu details',
  'Sobre o seu Cardápio Digital': 'About your digital menu',
  'Configure os tipos de pratos e a forma como você atende seus clientes.':
    'Set up the types of dishes and how you serve your customers.',
  '1. Categorias do cardápio': '1. Menu categories',
  Entradas: 'Starters',
  'Pratos principais': 'Main dishes',
  'Hambúrgueres/Pizzas': 'Burgers/Pizzas',
  Bebidas: 'Drinks',
  Sobremesas: 'Desserts',
  'Combos e promoções': 'Combos and promotions',
  Outros: 'Others',
  '2. Você quer receber pedidos para entrega?': '2. Do you want to receive delivery orders?',
  Sim: 'Yes',
  Não: 'No',
  'Como o cliente pede? (multi-seleção)': 'How do customers order? (multiple choice)',
  'Pelo WhatsApp': 'Via WhatsApp',
  'Pelo site': 'Via website',
  'Por telefone': 'By phone',
  // Identidade
  Identidade: 'Identity',
  'Qual o seu ramo e o nome do seu negócio?': 'What is your industry and business name?',
  'Conte-nos sobre a sua marca para alinharmos o design ao seu setor.':
    'Tell us about your brand so we can align the design with your sector.',
  'Nome do negócio': 'Business name',
  'Ex: Orvy Doces, Doceria Bonbon...': 'E.g.: Orvy Sweets, Bonbon Bakery...',
  'Ramo de atuação': 'Industry',
  Alimentação: 'Food',
  'Beleza e estética': 'Beauty and aesthetics',
  Saúde: 'Health',
  Moda: 'Fashion',
  Serviços: 'Services',
  Educação: 'Education',
  Tecnologia: 'Technology',
  Construção: 'Construction',
  Automotivo: 'Automotive',
  // Objetivo
  'Qual o objetivo principal do site?': 'What is the main goal of the website?',
  'Todo site bem sucedido é construído em torno de uma meta clara.':
    'Every successful website is built around a clear goal.',
  'Vender mais': 'Sell more',
  'Atrair novos clientes': 'Attract new customers',
  'Passar credibilidade': 'Build credibility',
  'Mostrar meus trabalhos': 'Showcase my work',
  'Receber orçamentos e contatos': 'Receive quotes and contacts',
  'Automatizar pedidos/agendamentos': 'Automate orders/bookings',
  // Seções
  Estrutura: 'Structure',
  'Quais seções você gostaria no site?': 'Which sections would you like on the website?',
  'Selecione todas as seções que você considera importantes para a sua página.':
    'Select all the sections you consider important for your page.',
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
  // Estilo
  Design: 'Design',
  'Estilo visual e paleta de cores': 'Visual style and colour palette',
  'Escolha a atmosfera que mais combina com a sua marca.':
    'Choose the atmosphere that best fits your brand.',
  '1. Estilo do layout': '1. Layout style',
  '2. Paleta de cores sugerida': '2. Suggested colour palette',
  'Moderno e minimalista': 'Modern and minimalist',
  'Elegante e sofisticado': 'Elegant and sophisticated',
  'Divertido e colorido': 'Fun and colourful',
  'Corporativo e confiável': 'Corporate and trustworthy',
  'Ousado e impactante': 'Bold and striking',
  'Clássico e aconchegante': 'Classic and cosy',
  'Neon noturno': 'Neon night',
  Oceano: 'Ocean',
  Terracota: 'Terracotta',
  Floresta: 'Forest',
  'Minimal preto e branco': 'Minimal black and white',
  'Dourado royal': 'Royal gold',
  // Conteúdo
  Material: 'Material',
  'O que você já possui para o site?': 'What do you already have for the website?',
  'Não se preocupe se ainda não tiver tudo pronto. Nós também podemos ajudar com logos e textos!':
    "Don't worry if you don't have everything ready. We can also help with logos and texts!",
  Logo: 'Logo',
  'Fotos dos produtos/serviços': 'Photos of products/services',
  'Textos prontos': 'Ready texts',
  'Domínio próprio': 'Own domain',
  'Perfis nas redes sociais': 'Social media profiles',
  'Ainda não tenho nada': "I don't have anything yet",
  // Extras
  Recursos: 'Features',
  'Funcionalidades extras desejadas': 'Extra features you want',
  'Selecione as integrações que gostaria de incluir. Você pode continuar mesmo sem marcar nenhuma.':
    'Select the integrations you would like to include. You can continue without selecting any.',
  'Pagamentos online': 'Online payments',
  'Área administrativa': 'Admin area',
  // Prazo
  Cronograma: 'Schedule',
  'Qual o prazo desejado para lançamento?': 'What is your desired launch date?',
  'Informe a urgência do seu projeto para organizarmos nosso calendário.':
    'Tell us how urgent your project is so we can organise our calendar.',
  'Urgente (até 2 semanas)': 'Urgent (within 2 weeks)',
  'Em 1 mês': 'In 1 month',
  'Em 2 a 3 meses': 'In 2 to 3 months',
  'Sem pressa': 'No rush',
  // Pacotes
  Pacotes: 'Packages',
  'Escolha o pacote do seu projeto': 'Choose the package for your project',
  'Os preços e prazos são carregados do nosso catálogo oficial para o seu mercado.':
    'Prices and timelines are loaded from our official catalogue for your market.',
  'Não foi possível carregar os pacotes agora.': 'We could not load the packages right now.',
  'Tentar novamente': 'Try again',
  'Carregando pacotes...': 'Loading packages...',
  Selecionar: 'Select',
  Selecionado: 'Selected',
  'Entrega em até 48h': 'Delivery within 48h',
  'após confirmação, materiais e aprovação do briefing':
    'after confirmation, materials and approval of the briefing',
  '3 a 7 dias úteis': '3 to 7 business days',
  'Prazo sob análise do projeto': 'Timeline under project review',
  'Perfil de cliente recomendado': 'Recommended client profile',
  'Principais funcionalidades': 'Main features',
  'Prazo estimado': 'Estimated timeline',
  'Ver recomendação da IA': 'See AI recommendation',
  'Recomendação da IA': 'AI recommendation',
  'Não foi possível obter a recomendação agora. Você pode continuar normalmente.':
    'We could not get the recommendation right now. You can continue normally.',
  'Prefiro informar um valor': 'I prefer to state an amount',
  'Valor que você pretende investir (opcional)': 'Amount you intend to invest (optional)',
  'Quanto você pretende investir?': 'How much do you intend to invest?',
  'Pacotes e investimento': 'Packages and investment',
  // Contato
  Contato_titulo: 'Contact',
  'Quem vai receber a proposta?': 'Who will receive the proposal?',
  'Seus dados serão usados exclusivamente para enviarmos o orçamento sob medida.':
    'Your details will only be used to send you a tailored quote.',
  'Seu nome completo': 'Your full name',
  'Seu WhatsApp': 'Your WhatsApp',
  'E-mail (opcional)': 'E-mail (optional)',
  'Ex: Ana Silva': 'E.g.: Ana Silva',
  'Por favor, informe seu nome (mínimo 2 caracteres).':
    'Please enter your name (at least 2 characters).',
  'Informe um WhatsApp válido com DDD, ex: (51) 99999-9999.':
    'Enter a valid WhatsApp number with area code, e.g. (51) 99999-9999.',
  'Informe um WhatsApp válido com código do país, ex: +44 20 7946 0958.':
    'Enter a valid WhatsApp number with country code, e.g. +44 20 7946 0958.',
  'Informe um e-mail válido ou deixe em branco.': 'Enter a valid e-mail or leave it blank.',
  // Resumo
  Revisão: 'Review',
  'Confira o resumo do seu briefing': 'Check your briefing summary',
  'Revise as informações antes de enviar. Você pode editar qualquer bloco com um clique.':
    'Review the information before sending. You can edit any block with one click.',
  'Tipo de site': 'Website type',
  'Produtos e Pagamentos': 'Products and payments',
  'Cardápio e Delivery': 'Menu and delivery',
  'Negócio e Ramo': 'Business and industry',
  'Objetivo Principal': 'Main goal',
  'Seções desejadas': 'Desired sections',
  'Estilo e Cores': 'Style and colours',
  'Conteúdo & Extras': 'Content & extras',
  'Já possui:': 'Already has:',
  'Extras:': 'Extras:',
  'Prazo e Investimento': 'Schedule and investment',
  Prazo: 'Schedule',
  Orçamento: 'Budget',
  'Seus Dados de Contato': 'Your contact details',
  Produtos: 'Products',
  Pagamentos: 'Payments',
  Categorias: 'Categories',
  Delivery: 'Delivery',
  'Não informado': 'Not informed',
  Nenhum: 'None',
  Nenhuma: 'None',
  'Pacote escolhido': 'Chosen package',
  'Investimento estimado': 'Estimated investment',
  'Não escolhido': 'Not chosen',
  'Planos de manutenção': 'Maintenance plans',
  'Quero saber sobre planos de manutenção': 'I want to know about maintenance plans',
  'Interesse em manutenção': 'Interest in maintenance',
  'Recomendação da IA (justificativa)': 'AI recommendation (reason)',
  'Enviar pelo WhatsApp': 'Send via WhatsApp',
  Enviando: 'Sending',
  'Enviando...': 'Sending...',
  'O WhatsApp abrirá com a mensagem pré-formatada para o número (51) 99227-6199':
    'WhatsApp will open with the pre-filled message to the number (51) 99227-6199',
  Editar: 'Edit',
  'Ocorreu um erro ao processar o envio. Tente novamente.':
    'There was an error processing the submission. Please try again.',
  'Editar tipo de site': 'Edit website type',
  'Editar produtos e pagamentos da loja': 'Edit store products and payments',
  'Editar cardápio e delivery': 'Edit menu and delivery',
  'Editar negócio e ramo': 'Edit business and industry',
  'Editar objetivo principal': 'Edit main goal',
  'Editar seções desejadas': 'Edit desired sections',
  'Editar estilo e cores': 'Edit style and colours',
  'Editar conteúdo que já possui': 'Edit content you already have',
  'Editar prazo': 'Edit schedule',
  'Editar mercado': 'Edit market',
  'Editar pacote': 'Edit package',
  'Editar recomendação': 'Edit recommendation',
  'Editar investimento': 'Edit investment',
  'Editar dados de contato': 'Edit contact details',
  // Confirmação
  'Recebemos seu briefing!': 'We received your brief!',
  'Sua proposta será respondida em breve. Se não abrir automaticamente a conversa no WhatsApp, chame a gente pelo botão abaixo.':
    'Your proposal will be answered soon. If the conversation does not open automatically on WhatsApp, reach out to us with the button below.',
  'Falar no WhatsApp': 'Talk on WhatsApp',
  Recomeçar: 'Start over',
  'Nosso time vai analisar seu projeto e enviar uma proposta personalizada.':
    'Our team will review your project and send a tailored proposal.',
  'Briefing Enviado com Sucesso': 'Briefing Sent Successfully',
  Confirmação: 'Confirmation',
  // Mercado (etapa)
  'Onde você está?': 'Where are you?',
  'Escolha seu mercado. Isso define o idioma, a moeda e os pacotes exibidos.':
    'Choose your market. This sets the language, currency and packages shown.',
  Sugerido: 'Suggested',
  'Continuar com o mercado selecionado.': 'Continue with the selected market.',
  'Progresso do briefing': 'Briefing progress',
  Carregando: 'Loading',
  'Carregando...': 'Loading...',
  'Seu projeto tem particularidades: nossa equipe pode enviar uma proposta personalizada — a escolha do pacote continua livre.':
    'Your project has particularities: our team can send a tailored proposal — the package choice remains free.',
  Manutenção: 'Maintenance',
  'Sim, quero saber mais': 'Yes, tell me more',
  'Não por enquanto': 'Not for now',
  // Títulos das etapas (sidebar)
  'Tipo de site_titulo': 'Website type',
  'Produtos e pagamentos': 'Products and payments',
  'Cardápio e delivery': 'Menu and delivery',
  'Ramo e nome do negócio': 'Industry and business name',
  'Objetivo principal': 'Main goal',
  'Estilo visual e cores': 'Visual style and colours',
  'Conteúdo que já possui': 'Content you already have',
  'Funcionalidades extras': 'Extra features',
  'Prazo desejado': 'Desired deadline',
  'Seus dados de contato': 'Your contact details',
  'Resumo e envio': 'Summary and send',
  // Rótulos curtos da sidebar
  Tipo: 'Type',
  Loja: 'Store',
  Cardápio: 'Menu',
  Negócio: 'Business',
  Objetivo: 'Goal',
  Seções: 'Sections',
  Estilo: 'Style',
  Conteúdo: 'Content',
  Resumo: 'Summary',
  // Página inicial
  'Orvy Lab | Briefing Rápido para Criação de Sites': 'Orvy Lab | Quick Website Creation Briefing',
  'Vamos criar o site do seu negócio': "Let's build your business website",
  'Responda algumas perguntas rápidas e receba uma proposta sob medida.':
    'Answer a few quick questions and receive a tailored proposal.',
  'Leva menos de 3 minutos.': 'It takes less than 3 minutes.',
  'Iniciar briefing': 'Start briefing',
  Garantia: 'Guarantee',
  'Sem compromisso': 'No commitment',
  Agilidade: 'Speed',
  'Resposta rápida': 'Fast response',
  Exclusivo: 'Exclusive',
  'Sob medida': 'Tailored',
  // Etiquetas de idioma
  Português: 'Português',
  English: 'English',
  Español: 'Español',
}

const ES: Record<string, string> = {
  // Navegação e geral
  Continuar: 'Continuar',
  Voltar: 'Atrás',
  'Voltar ao Resumo': 'Volver al resumen',
  'Etapa 1 de': 'Paso 1 de',
  Etapa: 'Paso',
  de: 'de',
  'Briefing de Criação': 'Brief de creación',
  'Etapas do briefing': 'Etapas del brief',
  'Pular para o conteúdo': 'Saltar al contenido',
  'Falar conosco no WhatsApp (abre em nova aba)':
    'Habla con nosotros por WhatsApp (abre en una pestaña nueva)',
  'Todos os direitos reservados': 'Todos los derechos reservados',
  Idioma: 'Idioma',
  'Escolha o idioma da interface': 'Elige el idioma de la interfaz',
  'Detectamos o idioma do seu navegador. Você pode trocar quando quiser.':
    'Detectamos el idioma de tu navegador. Puedes cambiarlo cuando quieras.',
  // Mercado
  Mercado: 'Mercado',
  Brasil: 'Brasil',
  Europa: 'Europa',
  'Em qual mercado o seu negócio está?': '¿En qué mercado está tu negocio?',
  'Valores em reais (R$) para negócios no Brasil.':
    'Valores en reales (R$) para negocios en Brasil.',
  'Valores em euros (€) para negócios na Europa.': 'Valores en euros (€) para negocios en Europa.',
  'Europa (€)': 'Europa (€)',
  'Brasil (R$)': 'Brasil (R$)',
  'Detectamos que você provavelmente está no mercado {mercado}. Confirme ou escolha o outro mercado.':
    'Detectamos que probablemente estás en el mercado de {mercado}. Confirma o elige el otro mercado.',
  'Escolha o mercado para ver os valores da sua região.':
    'Elige el mercado para ver los valores de tu región.',
  // Tipo de site
  'Qual o tipo de site que você precisa?': '¿Qué tipo de sitio web necesitas?',
  'Escolha a opção que melhor descreve o seu projeto. As etapas seguintes vão se adaptar a essa escolha.':
    'Elige la opción que mejor describa tu proyecto. Los siguientes pasos se adaptarán a tu elección.',
  'Descreva brevemente o que você precisa': 'Describe brevemente lo que necesitas',
  'Ex: Plataforma para reserva de salas e agendamentos...':
    'Ej.: Plataforma para reserva de salas y agendamientos...',
  Institucional: 'Corporativo',
  'Loja virtual': 'Tienda online',
  'Landing page': 'Landing page',
  Portfólio: 'Portafolio',
  'Cardápio digital': 'Menú digital',
  'Sistema/Painel': 'Sistema/Panel',
  Outro: 'Otro',
  'Apresentação profissional da sua empresa, serviços e história.':
    'Presentación profesional de tu empresa, servicios e historia.',
  'Venda produtos online com catálogo, carrinho e pagamentos.':
    'Vende productos online con catálogo, carrito y pagos.',
  'Página única focada em converter visitantes em leads ou vendas.':
    'Página única enfocada en convertir visitantes en leads o ventas.',
  'Destaque seus trabalhos, fotos e projetos de forma elegante.':
    'Destaca tus trabajos, fotos y proyectos de forma elegante.',
  'Cardápio online com categorias, preços e pedidos via WhatsApp.':
    'Menú online con categorías, precios y pedidos por WhatsApp.',
  'Painel administrativo, área de membros ou sistema sob medida.':
    'Panel administrativo, área de miembros o sistema a medida.',
  'Ideia personalizada ou necessidade diferente das opções acima.':
    'Idea personalizada o necesidad diferente de las opciones anteriores.',
  // Loja
  'Detalhes da Loja': 'Detalles de la tienda',
  'Sobre a sua Loja Virtual': 'Sobre tu tienda online',
  'Essas informações nos ajudam a dimensionar a melhor plataforma de e-commerce para você.':
    'Esta información nos ayuda a dimensionar la mejor plataforma de e-commerce para ti.',
  '1. Quantidade estimada de produtos': '1. Cantidad estimada de productos',
  '2. Meios de pagamento desejados': '2. Métodos de pago deseados',
  '(multi-seleção)': '(selección múltiple)',
  Pix: 'Pix',
  'Cartão de crédito': 'Tarjeta de crédito',
  Boleto: 'Boleto',
  'Mercado Pago / PagSeguro': 'Mercado Pago / PagSeguro',
  'Link de pagamento': 'Enlace de pago',
  'Ainda não sei': 'Aún no lo sé',
  // Cardápio
  'Detalhes do Cardápio': 'Detalles del menú',
  'Sobre o seu Cardápio Digital': 'Sobre tu menú digital',
  'Configure os tipos de pratos e a forma como você atende seus clientes.':
    'Configura los tipos de platos y la forma en que atiendes a tus clientes.',
  '1. Categorias do cardápio': '1. Categorías del menú',
  Entradas: 'Entrantes',
  'Pratos principais': 'Platos principales',
  'Hambúrgueres/Pizzas': 'Hamburguesas/Pizzas',
  Bebidas: 'Bebidas',
  Sobremesas: 'Postres',
  'Combos e promoções': 'Combos y promociones',
  Outros: 'Otros',
  '2. Você quer receber pedidos para entrega?': '2. ¿Quieres recibir pedidos a domicilio?',
  Sim: 'Sí',
  Não: 'No',
  'Como o cliente pede? (multi-seleção)': '¿Cómo pide el cliente? (selección múltiple)',
  'Pelo WhatsApp': 'Por WhatsApp',
  'Pelo site': 'Por el sitio web',
  'Por telefone': 'Por teléfono',
  // Identidade
  Identidade: 'Identidad',
  'Qual o seu ramo e o nome do seu negócio?': '¿Cuál es tu rubro y el nombre de tu negocio?',
  'Conte-nos sobre a sua marca para alinharmos o design ao seu setor.':
    'Cuéntanos sobre tu marca para alinear el diseño con tu sector.',
  'Nome do negócio': 'Nombre del negocio',
  'Ex: Orvy Doces, Doceria Bonbon...': 'Ej.: Orvy Dulces, Pastelería Bonbon...',
  'Ramo de atuação': 'Rubro',
  Alimentação: 'Alimentación',
  'Beleza e estética': 'Belleza y estética',
  Saúde: 'Salud',
  Moda: 'Moda',
  Serviços: 'Servicios',
  Educação: 'Educación',
  Tecnologia: 'Tecnología',
  Construção: 'Construcción',
  Automotivo: 'Automoción',
  // Objetivo
  'Qual o objetivo principal do site?': '¿Cuál es el objetivo principal del sitio?',
  'Todo site bem sucedido é construído em torno de uma meta clara.':
    'Todo sitio web exitoso se construye alrededor de una meta clara.',
  'Vender mais': 'Vender más',
  'Atrair novos clientes': 'Atraer nuevos clientes',
  'Passar credibilidade': 'Transmitir credibilidad',
  'Mostrar meus trabalhos': 'Mostrar mis trabajos',
  'Receber orçamentos e contatos': 'Recibir presupuestos y contactos',
  'Automatizar pedidos/agendamentos': 'Automatizar pedidos/reservas',
  // Seções
  Estrutura: 'Estructura',
  'Quais seções você gostaria no site?': '¿Qué secciones te gustaría tener en el sitio?',
  'Selecione todas as seções que você considera importantes para a sua página.':
    'Selecciona todas las secciones que consideres importantes para tu página.',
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
  // Estilo
  Design: 'Diseño',
  'Estilo visual e paleta de cores': 'Estilo visual y paleta de colores',
  'Escolha a atmosfera que mais combina com a sua marca.':
    'Elige la atmósfera que mejor combine con tu marca.',
  '1. Estilo do layout': '1. Estilo del diseño',
  '2. Paleta de cores sugerida': '2. Paleta de colores sugerida',
  'Moderno e minimalista': 'Moderno y minimalista',
  'Elegante e sofisticado': 'Elegante y sofisticado',
  'Divertido e colorido': 'Divertido y colorido',
  'Corporativo e confiável': 'Corporativo y confiable',
  'Ousado e impactante': 'Audaz e impactante',
  'Clássico e aconchegante': 'Clásico y acogedor',
  'Neon noturno': 'Neón nocturno',
  Oceano: 'Océano',
  Terracota: 'Terracota',
  Floresta: 'Bosque',
  'Minimal preto e branco': 'Minimalista blanco y negro',
  'Dourado royal': 'Dorado real',
  // Conteúdo
  Material: 'Material',
  'O que você já possui para o site?': '¿Qué ya tienes para el sitio?',
  'Não se preocupe se ainda não tiver tudo pronto. Nós também podemos ajudar com logos e textos!':
    'No te preocupes si aún no lo tienes todo listo. ¡También podemos ayudarte con logos y textos!',
  Logo: 'Logo',
  'Fotos dos produtos/serviços': 'Fotos de productos/servicios',
  'Textos prontos': 'Textos listos',
  'Domínio próprio': 'Dominio propio',
  'Perfis nas redes sociais': 'Perfiles en redes sociales',
  'Ainda não tenho nada': 'Todavía no tengo nada',
  // Extras
  Recursos: 'Funciones',
  'Funcionalidades extras desejadas': 'Funcionalidades extra deseadas',
  'Selecione as integrações que gostaria de incluir. Você pode continuar mesmo sem marcar nenhuma.':
    'Selecciona las integraciones que te gustaría incluir. Puedes continuar sin marcar ninguna.',
  'Pagamentos online': 'Pagos online',
  'Área administrativa': 'Área administrativa',
  // Prazo
  Cronograma: 'Cronograma',
  'Qual o prazo desejado para lançamento?': '¿Cuál es el plazo deseado de lanzamiento?',
  'Informe a urgência do seu projeto para organizarmos nosso calendário.':
    'Indícanos la urgencia de tu proyecto para organizar nuestro calendario.',
  'Urgente (até 2 semanas)': 'Urgente (hasta 2 semanas)',
  'Em 1 mês': 'En 1 mes',
  'Em 2 a 3 meses': 'En 2 a 3 meses',
  'Sem pressa': 'Sin prisa',
  // Pacotes
  Pacotes: 'Paquetes',
  'Escolha o pacote do seu projeto': 'Elige el paquete de tu proyecto',
  'Os preços e prazos são carregados do nosso catálogo oficial para o seu mercado.':
    'Los precios y plazos se cargan de nuestro catálogo oficial para tu mercado.',
  'Não foi possível carregar os pacotes agora.': 'No pudimos cargar los paquetes ahora.',
  'Tentar novamente': 'Intentar de nuevo',
  'Carregando pacotes...': 'Cargando paquetes...',
  Selecionar: 'Seleccionar',
  Selecionado: 'Seleccionado',
  'Entrega em até 48h': 'Entrega en hasta 48h',
  'após confirmação, materiais e aprovação do briefing':
    'tras confirmación, materiales y aprobación del brief',
  '3 a 7 dias úteis': '3 a 7 días hábiles',
  'Prazo sob análise do projeto': 'Plazo sujeto a análisis del proyecto',
  'Perfil de cliente recomendado': 'Perfil de cliente recomendado',
  'Principais funcionalidades': 'Funcionalidades principales',
  'Prazo estimado': 'Plazo estimado',
  'Ver recomendação da IA': 'Ver recomendación de la IA',
  'Recomendação da IA': 'Recomendación de la IA',
  'Não foi possível obter a recomendação agora. Você pode continuar normalmente.':
    'No pudimos obtener la recomendación ahora. Puedes continuar normalmente.',
  'Prefiro informar um valor': 'Prefiero indicar un valor',
  'Valor que você pretende investir (opcional)': 'Valor que piensas invertir (opcional)',
  'Quanto você pretende investir?': '¿Cuánto piensas invertir?',
  'Pacotes e investimento': 'Paquetes e inversión',
  Editar: 'Editar',
  'Ocorreu um erro ao processar o envio. Tente novamente.':
    'Ocurrió un error al procesar el envío. Inténtalo de nuevo.',
  'Editar tipo de site': 'Editar tipo de sitio',
  'Editar produtos e pagamentos da loja': 'Editar productos y pagos de la tienda',
  'Editar cardápio e delivery': 'Editar menú y delivery',
  'Editar negócio e ramo': 'Editar negocio y rubro',
  'Editar objetivo principal': 'Editar objetivo principal',
  'Editar seções desejadas': 'Editar secciones deseadas',
  'Editar estilo e cores': 'Editar estilo y colores',
  'Editar conteúdo que já possui': 'Editar contenido que ya tienes',
  'Editar prazo': 'Editar plazo',
  'Editar mercado': 'Editar mercado',
  'Editar pacote': 'Editar paquete',
  'Editar recomendação': 'Editar recomendación',
  'Editar investimento': 'Editar inversión',
  'Editar dados de contato': 'Editar datos de contacto',
  // Contato
  Contato_titulo: 'Contacto',
  'Quem vai receber a proposta?': '¿Quién recibirá la propuesta?',
  'Seus dados serão usados exclusivamente para enviarmos o orçamento sob medida.':
    'Tus datos se usarán exclusivamente para enviarte un presupuesto a medida.',
  'Seu nome completo': 'Tu nombre completo',
  'Seu WhatsApp': 'Tu WhatsApp',
  'E-mail (opcional)': 'Correo electrónico (opcional)',
  'Ex: Ana Silva': 'Ej.: Ana Silva',
  'Por favor, informe seu nome (mínimo 2 caracteres).':
    'Por favor, ingresa tu nombre (mínimo 2 caracteres).',
  'Informe um WhatsApp válido com DDD, ex: (51) 99999-9999.':
    'Ingresa un WhatsApp válido con código de área, ej.: (51) 99999-9999.',
  'Informe um WhatsApp válido com código do país, ex: +44 20 7946 0958.':
    'Ingresa un WhatsApp válido con código de país, ej.: +44 20 7946 0958.',
  'Informe um e-mail válido ou deixe em branco.':
    'Ingresa un correo electrónico válido o déjalo en blanco.',
  // Resumo
  Revisão: 'Revisión',
  'Confira o resumo do seu briefing': 'Revisa el resumen de tu brief',
  'Revise as informações antes de enviar. Você pode editar qualquer bloco com um clique.':
    'Revisa la información antes de enviar. Puedes editar cualquier bloque con un clic.',
  'Tipo de site': 'Tipo de sitio',
  'Produtos e Pagamentos': 'Productos y pagos',
  'Cardápio e Delivery': 'Menú y delivery',
  'Negócio e Ramo': 'Negocio y rubro',
  'Objetivo Principal': 'Objetivo principal',
  'Seções desejadas': 'Secciones deseadas',
  'Estilo e Cores': 'Estilo y colores',
  'Conteúdo & Extras': 'Contenido y extras',
  'Já possui:': 'Ya tiene:',
  'Extras:': 'Extras:',
  'Prazo e Investimento': 'Plazo e inversión',
  Prazo: 'Plazo',
  Orçamento: 'Presupuesto',
  'Seus Dados de Contato': 'Tus datos de contacto',
  Produtos: 'Productos',
  Pagamentos: 'Pagos',
  Categorias: 'Categorías',
  Delivery: 'Delivery',
  'Não informado': 'No informado',
  Nenhum: 'Ninguno',
  Nenhuma: 'Ninguna',
  'Pacote escolhido': 'Paquete elegido',
  'Investimento estimado': 'Inversión estimada',
  'Não escolhido': 'No elegido',
  'Planos de manutenção': 'Planes de mantenimiento',
  'Quero saber sobre planos de manutenção': 'Quiero saber sobre planes de mantenimiento',
  'Interesse em manutenção': 'Interés en mantenimiento',
  'Recomendação da IA (justificativa)': 'Recomendación de la IA (justificación)',
  'Enviar pelo WhatsApp': 'Enviar por WhatsApp',
  Enviando: 'Enviando',
  'Enviando...': 'Enviando...',
  'O WhatsApp abrirá com a mensagem pré-formatada para o número (51) 99227-6199':
    'WhatsApp se abrirá con el mensaje preformateado para el número (51) 99227-6199',
  // Confirmação
  'Recebemos seu briefing!': '¡Recibimos tu brief!',
  'Sua proposta será respondida em breve. Se não abrir automaticamente a conversa no WhatsApp, chame a gente pelo botão abaixo.':
    'Tu propuesta será respondida pronto. Si no se abre automáticamente la conversación en WhatsApp, escríbenos con el botón de abajo.',
  'Falar no WhatsApp': 'Hablar por WhatsApp',
  Recomeçar: 'Empezar de nuevo',
  'Nosso time vai analisar seu projeto e enviar uma proposta personalizada.':
    'Nuestro equipo analizará tu proyecto y enviará una propuesta personalizada.',
  'Briefing Enviado com Sucesso': 'Brief enviado con éxito',
  Confirmação: 'Confirmación',
  // Mercado (etapa)
  'Onde você está?': '¿Dónde estás?',
  'Escolha seu mercado. Isso define o idioma, a moeda e os pacotes exibidos.':
    'Elige tu mercado. Esto define la moneda y los paquetes mostrados.',
  Sugerido: 'Sugerido',
  'Continuar com o mercado selecionado.': 'Continuar con el mercado seleccionado.',
  'Progresso do briefing': 'Progreso del brief',
  Carregando: 'Cargando',
  'Carregando...': 'Cargando...',
  'Seu projeto tem particularidades: nossa equipe pode enviar uma proposta personalizada — a escolha do pacote continua livre.':
    'Tu proyecto tiene particularidades: nuestro equipo puede enviar una propuesta personalizada — la elección del paquete sigue siendo libre.',
  Manutenção: 'Mantenimiento',
  'Sim, quero saber mais': 'Sí, quiero saber más',
  'Não por enquanto': 'No por ahora',
  // Títulos das etapas (sidebar)
  'Tipo de site_titulo': 'Tipo de sitio',
  'Produtos e pagamentos': 'Productos y pagos',
  'Cardápio e delivery': 'Menú y delivery',
  'Ramo e nome do negócio': 'Rubro y nombre del negocio',
  'Objetivo principal': 'Objetivo principal',
  'Estilo visual e cores': 'Estilo visual y colores',
  'Conteúdo que já possui': 'Contenido que ya tienes',
  'Funcionalidades extras': 'Funcionalidades extra',
  'Prazo desejado': 'Plazo deseado',
  'Seus dados de contato': 'Tus datos de contacto',
  'Resumo e envio': 'Resumen y envío',
  // Rótulos curtos da sidebar
  Tipo: 'Tipo',
  Loja: 'Tienda',
  Cardápio: 'Menú',
  Negócio: 'Negocio',
  Objetivo: 'Objetivo',
  Seções: 'Secciones',
  Estilo: 'Estilo',
  Conteúdo: 'Contenido',
  Resumo: 'Resumen',
  // Página inicial
  'Orvy Lab | Briefing Rápido para Criação de Sites':
    'Orvy Lab | Brief rápido para la creación de sitios web',
  'Vamos criar o site do seu negócio': 'Creemos el sitio web de tu negocio',
  'Responda algumas perguntas rápidas e receba uma proposta sob medida.':
    'Responde unas preguntas rápidas y recibe una propuesta a medida.',
  'Leva menos de 3 minutos.': 'Toma menos de 3 minutos.',
  'Iniciar briefing': 'Iniciar brief',
  Garantia: 'Garantía',
  'Sem compromisso': 'Sin compromiso',
  Agilidade: 'Agilidad',
  'Resposta rápida': 'Respuesta rápida',
  Exclusivo: 'Exclusivo',
  'Sob medida': 'A medida',
  // Etiquetas de idioma
  Português: 'Português',
  English: 'English',
  Español: 'Español',
}

// Títulos da etapa de referências visuais (chave = título do passo).
const REFERENCIAS_EN: Record<string, string> = {
  'Referências visuais': 'Visual references',
}
const REFERENCIAS_ES: Record<string, string> = {
  'Referências visuais': 'Referencias visuales',
}

const DICTS: Record<Locale, Record<string, string>> = {
  'pt-BR': {},
  en: { ...EN, ...REFERENCIAS_EN },
  es: { ...ES, ...REFERENCIAS_ES },
}

/** Retorna uma função de tradução para o idioma informado. */
export function makeT(locale: Locale) {
  const dict = DICTS[locale] || {}
  return (text: string): string => dict[text] ?? text
}
