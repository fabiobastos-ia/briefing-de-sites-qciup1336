// Usuário administrador provisório para o painel /admin.
// A senha é PROVISÓRIA e deve ser trocada no primeiro acesso.
migrate(
  (app) => {
    const usersCol = app.findCollectionByNameOrId('users')
    const email = 'admin@orvylab.com'
    try {
      app.findAuthRecordByEmail('users', email)
      return
    } catch (_) {}
    const u = new Record(usersCol)
    u.setEmail(email)
    u.setPassword('OrvyLab-Provisoria-2026')
    u.setVerified(true)
    u.set('name', 'Administrador')
    app.save(u)
  },
  (app) => {
    try {
      const u = app.findAuthRecordByEmail('users', 'admin@orvylab.com')
      app.delete(u)
    } catch (_) {}
  },
)
