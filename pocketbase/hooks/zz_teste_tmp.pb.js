// TEMPORÁRIO — teste da rodada 2.5 (remover antes do commit).
// Reproduz o POST público exato que o frontend faz:
// create com FormData multipart no campo "referencias" (2 imagens), sem autenticação.
// Cron de 1 execução (o fetch do agente só faz GET); rota POST duplica o mesmo teste.
cronAdd('zz_teste_rodada25', '* * * * *', () => {
  const webp = (alpha) =>
    $security.md5('webp-' + alpha).slice(0, 4) + 'WEBPVP8L' + String.fromCharCode(
      14, 0, 0, 0, alpha, 0, 0, 0, 0, 0, 0, 0, 0
    ) + String.fromCharCode(alpha)

  const limite = '----skipbound' + $security.randomString(10)
  const campos = {
    tipo: 'Institucional',
    ramo: 'Tecnologia',
    negocio: 'Teste Rodada 2.5',
    objetivo: 'Passar credibilidade',
    secoes: JSON.stringify(['Home']),
    estilo: 'Moderno e minimalista',
    paleta: 'Oceano',
    conteudo: JSON.stringify(['Logo']),
    extras: JSON.stringify(['WhatsApp']),
    prazo: 'Sem pressa',
    investimento: 'Até R$ 2.000',
    nome: 'Teste Rodada 2.5',
    whatsapp: '(51) 99999-9999',
    idioma: 'pt-BR',
  }
  let corpo = ''
  for (const [k, v] of Object.entries(campos)) {
    corpo +=
      '--' + limite + '\r\n' +
      'Content-Disposition: form-data; name="' + k + '"\r\n\r\n' + v + '\r\n'
  }
  const arquivos = [{ nome: 'ref-a.webp', bytes: webp(0x41) }, { nome: 'ref-b.webp', bytes: webp(0x42) }]
  for (const a of arquivos) {
    corpo +=
      '--' + limite + '\r\n' +
      'Content-Disposition: form-data; name="referencias"; filename="' + a.nome + '"\r\n' +
      'Content-Type: image/webp\r\n\r\n' + a.bytes + '\r\n'
  }
  corpo += '--' + limite + '--\r\n'

  const base = $os.getenv('PB_INSTANCE_URL') || ''
  try {
    const res = $http.send({
      url: base + '/api/collections/briefings/records',
      method: 'POST',
      body: corpo,
      timeout: 15,
      headers: {
        'Content-Type': 'multipart/form-data; boundary=' + limite,
      },
    })
    let resposta = {}
    try { resposta = res.json } catch (_) { resposta = { bruto: String(res.body).slice(0, 400) } }
    console.log('ZZ-TESTE resultado: status=' + res.statusCode + ' resposta=' + JSON.stringify(resposta).slice(0, 500))
  } catch (err) {
    console.log('ZZ-TESTE erro: ' + String(err).slice(0, 500))
  }
})
