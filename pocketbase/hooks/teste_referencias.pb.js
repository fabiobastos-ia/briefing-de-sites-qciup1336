/// <reference path="../pb_data/types.d.ts" />
// TEMPORÁRIO (teste da Rodada 1): grava um briefing de teste com o campo
// "referencias" preenchido, para validar o campo file adicionado na migração
// 0010. O hook inteiro é removido antes do commit.
routerAdd('GET', '/admin-teste/criar-briefing-referencias', (e) => {
  const png = $filesystem.fileFromBytes(
    '\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR\x00\x00\x00\x01\x00\x00\x00\x01\x08\x06\x00\x00\x00\x1f\x15\xc4\x89\x00\x00\x00\rIDATx\x9cc\x00\x01\x00\x00\x05\x00\x01\r\n-\xb4\x00\x00\x00\x00IEND\xaeB`\x82',
    'referencia-1.png',
  )
  const jpg = $filesystem.fileFromBytes('\xff\xd8\xff\xdb\x00\x01', 'referencia-2.jpg')

  const col = $app.findCollectionByNameOrId('briefings')
  const record = new Record(col)
  record.set('tipo', 'Site institucional')
  record.set('ramo', 'Teste interno')
  record.set('negocio', 'Teste Referencias ORVY')
  record.set('objetivo', 'Validar campo referencias (Rodada 1)')
  record.set('secoes', JSON.stringify(['Home', 'Contato']))
  record.set('estilo', 'Moderno')
  record.set('paleta', 'Escuro')
  record.set('conteudo', JSON.stringify(['Logo']))
  record.set('extras', JSON.stringify([]))
  record.set('prazo', '1 mês')
  record.set('investimento', 'R$ 1.000 - R$ 2.000')
  record.set('nome', 'Teste Rodada 1')
  record.set('whatsapp', '+5511900000000')
  record.set('idioma', 'pt-BR')
  record.set('mercado', 'br')
  record.set('referencias', [png, jpg])
  $app.save(record)

  return e.json(200, {
    id: record.id,
    referencias: record.getStringSlice('referencias'),
  })
})
