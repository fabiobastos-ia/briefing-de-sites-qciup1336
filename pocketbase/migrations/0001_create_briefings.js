migrate(
  (app) => {
    const collection = new Collection({
      name: 'briefings',
      type: 'base',
      createRule: '', // público (qualquer visitante envia briefing)
      listRule: null, // superusuário apenas
      viewRule: null,
      updateRule: null,
      deleteRule: null,
      fields: [
        { name: 'tipo', type: 'text', required: true },
        { name: 'outro_tipo', type: 'text' },
        { name: 'ramo', type: 'text', required: true },
        { name: 'negocio', type: 'text', required: true },
        { name: 'objetivo', type: 'text', required: true },
        { name: 'secoes', type: 'json', required: true },
        { name: 'estilo', type: 'text', required: true },
        { name: 'paleta', type: 'text', required: true },
        { name: 'conteudo', type: 'json', required: true },
        { name: 'extras', type: 'json', required: true },
        { name: 'produtos_faixa', type: 'text' },
        { name: 'meios_pagamento', type: 'json' },
        { name: 'categorias_cardapio', type: 'json' },
        { name: 'delivery', type: 'text' },
        { name: 'entrega', type: 'json' },
        { name: 'prazo', type: 'text', required: true },
        { name: 'investimento', type: 'text', required: true },
        { name: 'nome', type: 'text', required: true },
        { name: 'whatsapp', type: 'text', required: true },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: [
        'CREATE INDEX idx_briefings_created ON briefings (created DESC)',
        'CREATE INDEX idx_briefings_whatsapp ON briefings (whatsapp)',
      ],
    })
    app.save(collection)
  },
  (app) => {
    try {
      const collection = app.findCollectionByNameOrId('briefings')
      app.delete(collection)
    } catch (_) {}
  },
)
