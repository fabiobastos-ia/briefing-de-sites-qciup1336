// Migração aditiva: campos de sincronização com a API de intake do ORVY Lab. Nada é removido.
migrate(
  (app) => {
    const collection = app.findCollectionByNameOrId('briefings')

    const ja = (name) => collection.fields.getByName(name) !== null

    const novos = ['protocolo', 'sync_status', 'sync_error']

    for (const name of novos) {
      if (ja(name)) continue
      collection.fields.add(new TextField({ name: name }))
    }

    app.save(collection)
  },
  (app) => {
    // Rollback não-destrutivo: os campos não são removidos para preservar dados já gravados.
  },
)
