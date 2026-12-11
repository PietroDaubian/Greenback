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
- Previsão do mês mais clara: mostra já gasto, ritmo diário variável e despesas fixas; fixas entram uma vez só na projeção.
- Previsão do mês sem lógica de gasto por dia: usa só receitas e despesas já lançadas, menos contas agendadas a pagar.
- Meta de fechamento: informa quanto falta ou sobra para terminar o mês com o valor desejado e leva a sobra ao simulador de investimentos.
- Editar lançamentos; salário repete todo mês e editar o valor vale daquele mês em diante (promoção ou redução); compras parceladas; limites por categoria com alerta; histórico de metas de fechamento.
- Parcelamento até 60x e Caixinhas para guardar dinheiro para uma compra específica, com progresso, guardar e retirar.
- Caixinhas ganharam menu próprio na barra inferior, com total guardado e edição de caixinha.
- Lançar ganhou tipo de cobrança: única, mensal (repete 12 meses) ou anual (repete 5 anos). Assinaturas e salário já vêm como mensal.
- Menus mais intuitivos: explicação curta em linguagem simples em cada cartão e guia “Como começar” para quem ainda não lançou nada.
- Menus simplificados sem explicações: Lançar mostra só o essencial (parcelas, cobrança e nova categoria em “Mais opções”) e a Economia esconde o avançado. Indicadores e gráficos de taxas atualizam sozinhos a cada 15 minutos e ao voltar para o app.
- Tocar no mês no Início abre o calendário para pular direto para outro mês/ano (setas continuam). Segurança: senha mínima de 8 caracteres com letra e número, espera após 5 tentativas de login erradas, código do app com PBKDF2 de 600 mil iterações e regra do Firestore validando a data de atualização (publicar as regras no Firebase).
- Segurança mais rígida: Firestore só aceita o dono com e-mail verificado (ou login Google), senha mínima de 10 caracteres com letra e número, espera após 3 logins errados e código do app de 6 números. Publicar firestore.rules no Firebase; contas de e-mail precisam verificar o e-mail para sincronizar.
- App Check preparado no código: ativa ao colar a chave pública do reCAPTCHA v3 em GB_APPCHECK_KEY no firebase-config.js. Passo a passo no arquivo greenback-firebase-seguranca.md entregue junto.
