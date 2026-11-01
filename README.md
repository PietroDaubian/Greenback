# Greenback

App de controle financeiro pessoal (lançamentos, cartão, calendário de contas, gráficos, câmbio e simuladores).

## Estrutura
- `index.html` — só a interface (sem scripts nem textos traduzidos dentro de código)
- `css/app.css` — estilos
- `lang/` — **um arquivo por idioma** (`pt-BR.js`, `en.js`). Mesmas chaves em todos. Para criar outro idioma, copie `en.js`, troque os valores e inclua o arquivo no `<head>` do `index.html`
- `js/boot.js` — inicialização (idioma, plataforma, sincronização local)
- `js/app.js` — lançamentos, cartão, calendário, configurações e backup
- `js/economia.js` — gráficos, câmbio, Selic/IPCA e simuladores
- `js/i18n.js` — mecanismo de tradução (usa os arquivos de `lang/`)
- `js/security.js` — biometria, código, bloqueio automático, privacidade na tela
- `js/auth.js` — contas online (Firebase)
- `firebase-config.js` — suas chaves do Firebase
- `firestore.rules` — regras de acesso do banco (cole no Firebase)

Sem configurar o Firebase, os dados ficam só no aparelho.
