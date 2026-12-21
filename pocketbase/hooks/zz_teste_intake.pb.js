// TEMPORÁRIO — hook de teste da Rodada 4 (intake no create). REMOVER antes do commit.
cronAdd('zz_intake_r4', '*/2 * * * *', () => {
  try {
    const col = $app.findCollectionByNameOrId('briefings')
    const rec = new Record(col)
    const PNG =
      'iVBORw0KGgoAAAANSUhEUgAAAAgAAAAIAQMAAAD+wSzIAAAABlBMVEX///+/v7+jQ3Y5AAAADklEQVQI12P4AIX8EAgALgAD/aNpbtEAAAAASUVORK5CYII='
    const raw = atob(PNG)
    let bin = ''
    for (let i = 0; i < raw.length; i++) bin += String.fromCharCode(raw.charCodeAt(i))
    rec.set('tipo', 'Landing page')
    rec.set('ramo', 'Teste')
    rec.set('negocio', 'Teste Intake Create R4')
    rec.set('objetivo', 'Passar credibilidade')
    rec.set('secoes', ['Sobre nós', 'Destaques do dia'])
    rec.set('estilo', 'Divertido e colorido')
    rec.set('paleta', 'Neon noturno')
    rec.set('conteudo', ['Fotos dos produtos/serviços'])
    rec.set('extras', ['Instagram'])
    rec.set('prazo', 'Em 2 a 3 meses')
    rec.set('investimento', 'R$ 300 a R$ 600')
    rec.set('nome', 'TESTE RODADA 4')
    rec.set('whatsapp', '(51) 90000-0000')
    rec.set('email', 'teste-r4@example.com')
    rec.set('mercado', 'br')
    rec.set('idioma', 'pt-BR')
    rec.set('pacote_escolhido', 'start')
    rec.set('versao_form', 2)
    rec.set('referencias', [$filesystem.fileFromBytes(bin, 'ref_teste_r4.png')])
    $app.save(rec)
    console.log('ZZ-TESTE R4: briefing criado com imagem, id=' + rec.id)
  } catch (err) {
    console.error('ZZ-TESTE R4 erro: ' + String(err))
  }
})
