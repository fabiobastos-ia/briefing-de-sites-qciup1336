// Migração aditiva: campo de arquivos "referencias" na coleção briefings
// (imagens de referência enviadas pelo cliente).
// Múltiplo, máx. 10 arquivos, jpg/jpeg/png/webp, máx. 5 MB cada.
// Regras da coleção permanecem como estão (público só create; leitura autenticada).
migrate(
  (app) => {
    const collection = app.findCollectionByNameOrId('briefings')

    if (collection.fields.getByName('referencias')) return

    collection.fields.add(
      new FileField({
        name: 'referencias',
        maxSelect: 10,
        maxSize: 5242880,
        mimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
        thumbs: ['100x100'],
      }),
    )

    app.save(collection)
  },
  (app) => {
    // Rollback não-destrutivo: o campo não é removido para preservar
    // arquivos já gravados pelo formulário.
  },
)
