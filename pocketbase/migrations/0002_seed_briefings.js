migrate(
  (app) => {
    const collection = app.findCollectionByNameOrId('briefings')

    // Idempotente: verificar se já existem exemplos
    const existing = app.findRecordsByFilter(
      'briefings',
      "negocio = 'Doceria Bonbon' || negocio = 'Studio Vetor'",
      '-created',
      2,
      0,
    )
    if (existing && existing.length > 0) {
      return
    }

    // Exemplo 1: Doceria Bonbon (Cardápio Digital)
    const b1 = new Record(collection)
    b1.set('tipo', 'Cardápio digital')
    b1.set('outro_tipo', '')
    b1.set('ramo', 'Alimentação')
    b1.set('negocio', 'Doceria Bonbon')
    b1.set('objetivo', 'Automatizar pedidos/agendamentos')
    b1.set('secoes', ['Destaques do dia', 'Cardápio completo', 'Sobre nós', 'Contato/WhatsApp'])
    b1.set('estilo', 'Divertido e colorido')
    b1.set('paleta', 'Terracota')
    b1.set('conteudo', ['Logo', 'Fotos dos produtos/serviços', 'Perfis nas redes sociais'])
    b1.set('extras', ['WhatsApp', 'Instagram'])
    b1.set('categorias_cardapio', ['Sobremesas', 'Combos e promoções', 'Bebidas'])
    b1.set('delivery', 'Sim')
    b1.set('entrega', ['Pelo WhatsApp'])
    b1.set('prazo', 'Urgente (até 2 semanas)')
    b1.set('investimento', 'R$ 2.000 a R$ 5.000')
    b1.set('nome', 'Mariana Silva')
    b1.set('whatsapp', '(51) 98765-4321')
    app.save(b1)

    // Exemplo 2: Studio Vetor (Portfólio)
    const b2 = new Record(collection)
    b2.set('tipo', 'Portfólio')
    b2.set('outro_tipo', '')
    b2.set('ramo', 'Tecnologia')
    b2.set('negocio', 'Studio Vetor')
    b2.set('objetivo', 'Mostrar meus trabalhos')
    b2.set('secoes', ['Início', 'Sobre', 'Projetos', 'Depoimentos', 'Contato'])
    b2.set('estilo', 'Moderno e minimalista')
    b2.set('paleta', 'Neon noturno')
    b2.set('conteudo', ['Logo', 'Textos prontos', 'Domínio próprio'])
    b2.set('extras', ['WhatsApp', 'Instagram', 'Área administrativa'])
    b2.set('prazo', 'Em 1 mês')
    b2.set('investimento', 'R$ 5.000 a R$ 10.000')
    b2.set('nome', 'Lucas Bastos')
    b2.set('whatsapp', '(51) 99112-2334')
    app.save(b2)
  },
  (app) => {
    try {
      const existing = app.findRecordsByFilter(
        'briefings',
        "negocio = 'Doceria Bonbon' || negocio = 'Studio Vetor'",
        '-created',
        10,
        0,
      )
      for (const record of existing) {
        app.delete(record)
      }
    } catch (_) {}
  },
)
