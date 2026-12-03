// Dicionário simples pt-BR / en. A chave é o próprio texto em português:
// se não houver tradução, o texto original é exibido.
export type Locale = 'pt' | 'en'

export function localeFromMercado(mercado: string): Locale {
  return mercado === 'eu' ? 'en' : 'pt'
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
  // Mercado
  Mercado: 'Market',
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
  Carregando: 'Loading',
  'Carregando...': 'Loading...',
  'Seu projeto tem particularidades: nossa equipe pode enviar uma proposta personalizada — a escolha do pacote continua livre.':
    'Your project has particularities: our team can send a tailored proposal — the package choice remains free.',
  Manutenção: 'Maintenance',
  'Sim, quero saber mais': 'Yes, tell me more',
  'Não por enquanto': 'Not for now',
}

/** Retorna uma função de tradução para o idioma informado. */
export function makeT(locale: Locale) {
  return (text: string): string => (locale === 'en' ? (EN[text] ?? text) : text)
}
