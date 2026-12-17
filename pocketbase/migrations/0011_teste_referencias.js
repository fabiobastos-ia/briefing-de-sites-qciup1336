// Migração de TESTE (Rodada 1): grava um briefing de exemplo com o campo
// "referencias" preenchido (2 imagens válidas), para validar o campo file
// adicionado na migração 0010 e a exibição de miniaturas no painel /admin.
// Idempotente: nada faz se o registro de teste já existir.
// Não altera nenhuma estrutura — apenas insere dados de teste.
migrate(
  (app) => {
    const registros = app.findRecordsByFilter(
      'briefings',
      "negocio = 'Teste Referencias ORVY'",
      '',
      1,
      0,
    )
    if (registros.length > 0) return

    const png = app.newFileFromBytes(
      '\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR\x00\x00\x00\x01\x00\x00\x00\x01\x08\x06\x00\x00\x00\x1f\x15\xc4\x89\x00\x00\x00\rIDATx\x9cc\x00\x01\x00\x00\x05\x00\x01\r\n-\xb4\x00\x00\x00\x00IEND\xaeB`\x82',
      'referencia-1.png',
    )
    const jpg = app.newFileFromBytes('\xff\xd8\xff\xdb\x00\x01', 'referencia-2.jpg')

    const col = app.findCollectionByNameOrId('briefings')
    const record = new Record(col)
    record.set('tipo', 'Site institucional')
    record.set('ramo', 'Teste interno')
    record.set('negocio', 'Teste Referencias ORVY')
    record.set('objetivo', 'Validar campo referencias (Rodada 1)')
    record.set('secoes', ['Home', 'Contato'])
    record.set('estilo', 'Moderno')
    record.set('paleta', 'Escuro')
    record.set('conteudo', ['Logo'])
    record.set('extras', [])
    record.set('prazo', '1 mês')
    record.set('investimento', 'R$ 1.000 - R$ 2.000')
    record.set('nome', 'Teste Rodada 1')
    record.set('whatsapp', '+5511900000000')
    record.set('idioma', 'pt-BR')
    record.set('mercado', 'br')
    record.set('referencias', [png, jpg])
    app.save(record)
  },
  (app) => {
    // Rollback remove apenas o registro de teste criado acima.
    try {
      const registros = app.findRecordsByFilter('briefings', "negocio = 'Teste Referencias ORVY'")
      for (const r of registros) app.delete(r)
    } catch (_) {
      // nada a remover
    }
  },
)
