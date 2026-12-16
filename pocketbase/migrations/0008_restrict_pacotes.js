// Migração 0008 — restringe a escrita na coleção `pacotes` a superusuários.
// createRule/updateRule/deleteRule = null → apenas superusuários (painel Skip Cloud).
// Leitura (list/view) permanece como definida em 0004: público vê apenas ativos,
// autenticados veem todos. Nunca "" (que significaria público).
migrate(
  (app) => {
    const col = app.findCollectionByNameOrId('pacotes')
    col.createRule = null
    col.updateRule = null
    col.deleteRule = null
    app.save(col)
  },
  (app) => {
    // Reverte ao estado anterior (autenticados podiam escrever).
    const col = app.findCollectionByNameOrId('pacotes')
    col.createRule = '@request.auth.id != ""'
    col.updateRule = '@request.auth.id != ""'
    col.deleteRule = '@request.auth.id != ""'
    app.save(col)
  },
)
