# Greenback

App de controle financeiro pessoal (lançamentos, cartão, calendário de contas, gráficos, câmbio e simuladores).

## Arquivos (todos na mesma pasta, para facilitar o envio ao GitHub)
- `index.html` — só a interface (sem scripts nem textos traduzidos dentro de código)
- `app.css` — estilos
- `lang-pt-BR.js`, `lang-en.js` — **um arquivo por idioma**, com as mesmas chaves. Para criar outro idioma, copie `lang-en.js`, troque os valores e inclua o arquivo no `<head>` do `index.html`
- `boot.js` — inicialização (idioma, plataforma, sincronização local)
- `app.js` — lançamentos, cartão, calendário, configurações e backup
- `economia.js` — gráficos, câmbio, Selic/IPCA e simuladores
- `i18n.js` — mecanismo de tradução (usa os arquivos `lang-*.js`)
- `security.js` — biometria, código, bloqueio automático, privacidade na tela
- `auth.js` — contas online (Firebase)
- `firebase-config.js` — suas chaves do Firebase (não substitua pelo do pacote)
- `firestore.rules` — regras de acesso do banco (cole no Firebase)
- `sw.js`, `sw-register.js`, `manifest.webmanifest`, ícones — modo offline e instalação

Se algum arquivo faltar no GitHub, o app mostra um aviso amarelo no topo.

## Alterações desta versão
- Tela inicial mostra quanto sobra após contas agendadas e uma média segura por dia.
- Botões de lançamento rápido para Mercado, Delivery, Transporte, Farmácia e Lazer.
- Correções de textos cortados e espaço inferior para a barra de navegação.
- Copiloto financeiro PRO: “Posso comprar isso?”, previsão de fechamento do mês e radar de recorrências/assinaturas.
- Despesas na categoria Assinaturas repetem automaticamente nos próximos 12 meses; as demais ficam só no mês escolhido.
- Copiloto financeiro e Previsão do mês separados em cartões independentes na tela inicial.
