// Migração 0009 — rotaciona a senha do usuário administrador criado em
// 0005_admin_user.js, usando o secret ADMIN_PASSWORD.
// O valor do secret nunca é logado nem exposto.
migrate(
  (app) => {
    const senha = $os.getenv('ADMIN_PASSWORD')
    if (!senha) {
      throw new Error('defina ADMIN_PASSWORD no Skip Cloud antes de aplicar (painel → Secrets)')
    }

    const email = 'admin@orvylab.com'
    let u
    try {
      u = app.findFirstRecordByFilter('users', 'email = {:e} && verified = true', { e: email })
    } catch (_) {
      // Usuário ainda não existe (banco novo): cria com a senha do secret.
      const usersCol = app.findCollectionByNameOrId('users')
      u = new Record(usersCol)
      u.setEmail(email)
      u.set('name', 'Administrador')
      u.setVerified(true)
    }

    u.setPassword(senha)
    app.save(u)
    console.log('migração 0009: senha do administrador atualizada com sucesso')
  },
  (app) => {
    // Sem reversão segura: a senha antiga era pública e não deve ser restaurada.
    console.log('migração 0009 (down): nenhuma ação — a senha rotacionada é mantida')
  },
)
