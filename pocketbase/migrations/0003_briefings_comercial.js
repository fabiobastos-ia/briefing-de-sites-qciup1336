// Migração aditiva: campos comerciais na coleção briefings. Nada é removido.
migrate(
  (app) => {
    const collection = app.findCollectionByNameOrId('briefings')

    const ja = (name) => collection.fields.getByName(name) !== null

    const novos = [
      { name: 'mercado', type: 'text' },
      { name: 'idioma', type: 'text' },
      { name: 'pacote_escolhido', type: 'text' },
      { name: 'pacote_recomendado', type: 'text' },
      { name: 'justificativa_ia', type: 'text' },
      { name: 'investimento_estimado', type: 'text' },
      { name: 'caso_especial', type: 'bool' },
      { name: 'email', type: 'text' },
      { name: 'interesse_manutencao', type: 'text' },
      { name: 'versao_form', type: 'number' },
    ]

    for (const campo of novos) {
      if (ja(campo.name)) continue
      if (campo.type === 'text') collection.fields.add(new TextField({ name: campo.name }))
      if (campo.type === 'bool') collection.fields.add(new BoolField({ name: campo.name }))
      if (campo.type === 'number') collection.fields.add(new NumberField({ name: campo.name }))
    }

    app.save(collection)

    // Briefings antigos ficam sem versão: tratados como versão 1 pelo painel.
  },
  (app) => {
    // Rollback não-destrutivo: os campos adicionados não são removidos
    // para preservar dados já gravados pelo formulário.
  },
)
