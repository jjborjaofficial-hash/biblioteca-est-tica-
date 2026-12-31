# PENDENTE — BIBLIOTECA DIGITAL

## Bloqueadores de produção
- [ ] Revogar a chave ePay sk_live_ e o segredo whsec_ que foram partilhados na conversa; gerar credenciais novas antes de qualquer cobrança real.
- [ ] Configurar no Render EPAY_SECRET_KEY (chave sk_ nova) e EPAY_WEBHOOK_SECRET (segredo whsec_ novo), sem os colocar no GitHub nem em mensagens.
- [ ] O utilizador ainda está a carregar os PDFs; não tornar o repositório privado antes de receber a confirmação dele. Depois dos uploads, migrar os PDFs para armazenamento privado persistente e alterar a visibilidade do repositório conforme autorização do utilizador.
- [ ] A base PostgreSQL actual é gratuita e temporária: migrar para plano persistente ou fazer backup/migração antes de 28-01-2027.
- [x] Implementar adaptador de armazenamento privado S3-compatible no backend; em produção, não permite fallback silencioso para disco efémero.
- [ ] Criar/configurar bucket privado S3-compatible (ou disco persistente pago) e preencher `S3_ENDPOINT`, `S3_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` e `S3_REGION` no backend.
- [ ] Confirmar quais dos quatro livros já carregados serão gratuitos e quais farão parte do pacote pago; obter títulos/descrições finais dos 32 livros.
- [ ] O utilizador continuará a enviar os restantes PDFs; associar cada ficheiro ao título correcto sem expor ficheiros pagos.

## Implementação e validação
- [ ] Na página da conta, apresentar cada livro numa linha horizontal compacta, com o título à esquerda, espaçamento moderado e seta de download alinhada à direita.
- [ ] Confirmar que a seta inicia o download real do PDF correspondente e não apenas abre uma página ou executa uma acção visual.
- [ ] Validar o limite de 3 downloads por utilizador, separadamente para cada PDF pago; o quarto download do mesmo PDF deve ser bloqueado sem afectar a quota dos restantes livros.
- [ ] Confirmar que os dois livros gratuitos continuam separados e sem consumir a quota dos PDFs pagos.
- [x] Preservar a encomenda pendente e a mesma referência/idempotência entre tentativas de checkout.
- [x] Preservar o destino de pagamento quando o utilizador precisa de iniciar sessão ou criar conta antes de comprar.
- [x] Diferenciar falhas de autenticação (401), autorização da loja (403), dados rejeitados (422), conflito de idempotência (409) e falhas de rede no pedido de checkout.
- [x] Registar no Render código HTTP, request ID e mensagem técnica limitada da ePay, sem registar chaves ou dados de autenticação.
- [ ] Confirmar deploy destas alterações e obter o código HTTP real de uma nova tentativa controlada.
- [ ] Confirmar deploy do endpoint de reconciliação ePay e do actualizador automático da conta.
- [ ] Testar checkout ePay em sandbox com chave sk_test_ e webhook de teste.
- [ ] Testar callback individual e webhook global assinado com credenciais novas.
- [ ] Só depois da validação, configurar a chave de produção e efectuar um teste controlado.
- [ ] Testar registo, login, logout e sessão em dispositivos diferentes.
- [ ] Validar até 3 downloads independentes por PDF, inclusive tentativas simultâneas.
- [ ] Confirmar que 99 MT é o preço único do pacote completo de 30 PDFs e que o pagamento confirmado desbloqueia os 30 livros.
- [ ] Testar concessão do pacote só após confirmação de pagamento, idempotência e rejeição de montante/transacção incorrectos.
- [ ] Testar PDFs privados e fluxo completo ponta a ponta antes de divulgar a plataforma.

## Arquitectura frontend/backend (2026-12-29)
- [x] Criada aplicação separada em `frontend/`, preservando páginas, estilos, componentes, identidade visual e animações.
- [x] Criada aplicação separada em `backend/` com API, autenticação, Prisma/PostgreSQL, ePay, reconciliação e downloads.
- [x] Frontend comunica com o backend por API; rewrites same-origin encaminham `/api/*` e preservam a sessão.
- [x] Render configurado com dois serviços: frontend `biblioteca-estatica` e backend `biblioteca-api`.
- [x] Chave `EPAY_SECRET_KEY` referenciada no backend a partir da variável que já existia no serviço antigo, sem revelar o valor.
- [x] Variáveis do frontend reduzidas a `BACKEND_URL` e `NODE_ENV`; credenciais e base de dados ficam no backend.
- [ ] Confirmar que o redeploy do frontend após a limpeza das variáveis terminou em LIVE.
- [ ] Verificar no Render que `EPAY_SECRET_KEY` começa por `sk_live_` ou `sk_test_`; não pode ser `pk_live_`.
- [ ] Criar e configurar um novo `EPAY_WEBHOOK_SECRET` (`whsec_`) se for usado o webhook geral; o segredo anterior foi revogado.
- [ ] Testar proxy no navegador, autenticação, catálogo, conta, checkout e downloads ponta a ponta.
- [ ] Investigar e corrigir com segurança as 6 vulnerabilidades reportadas pelo `npm install` no backend (1 moderada e 5 altas), identificando primeiro os pacotes afectados.
- [x] Criar adaptador de armazenamento privado S3-compatible no backend.
- [ ] Configurar credenciais e bucket privado S3-compatible; Render Free não tem disco persistente.

## Estado
Código-base implementado no GitHub. Frontend e backend estão separados e os dois serviços fizeram deploy LIVE, incluindo a limpeza das variáveis do frontend e o adaptador de armazenamento privado. A plataforma não está pronta para vendas reais. O checkout ainda precisa de teste real em sandbox; nenhuma transacção ePay foi confirmada. O utilizador mantém o repositório público enquanto termina os uploads; não alterar a visibilidade sem autorização.

- [ ] Executar e validar o workflow GitHub Actions de extracção das três capas reais; confirmar os três WebP gerados, a integração visual e o deploy Render.

## Integração Debito Pay — Visa/Mastercard
- [x] Adicionado o fornecedor DEBITOPAY às encomendas, mantendo EPAY como fornecedor por defeito.
- [x] Criado checkout de cartão via API oficial Debito Pay e selecção do método na página de pagamento.
- [x] Criado endpoint `/api/webhooks/debitopay` com validação HMAC-SHA256, janela anti-replay de cinco minutos e processamento idempotente.
- [x] Pagamento confirmado atribui os livros pagos activos existentes na base de dados; não cria nem substitui PDFs. A quota de downloads continua independente por livro.
- [x] Adicionado tratamento de falha e reembolso; eventos de payout são autenticados e reconhecidos, mas não alteram compras de livros.
- [x] Adicionada reconciliação de estado pela API Debito Pay, para o caso de o webhook atrasar.
- [x] Configurado no Render `DEBITOPAY_WALLET_CODE=43583` por decisão explícita do utilizador, reutilizando o mesmo identificador apresentado nos prints da carteira. A API ainda tem de confirmar se aceita este valor como `wallet_code`.
- [ ] Configurar no backend Render `DEBITOPAY_API_KEY` (sk_live) e `DEBITOPAY_WEBHOOK_SECRET` (whsec do webhook activo); estas duas variáveis não aparecem na lista de variáveis directas do serviço. Confirmar também se existem em grupo de ambiente ligado.
- [ ] Confirmar que o domínio `biblioteca-estatica.onrender.com` está autorizado na carteira Visa/Mastercard.
- [x] Confirmado deploy LIVE do backend com migração Prisma aplicada; commit `24d21d3f01956733d7b22c1cf3da01c06d9bb590` (Render deploy `dep-dcr1aiivcj2c73d7s86g`).
- [ ] Executar o teste de webhook no painel Debito Pay e confirmar HTTP 200 em Entregas recentes.
- [ ] Confirmar que o evento de teste aparece em Entregas recentes com resposta HTTP 200.
- [x] Página própria `/checkout/cartao` e integração do formulário transparente compiladas e publicadas no Render (frontend LIVE; deploy `dep-dcr7ufh2i80s73abne50`).
- [ ] Configurar/confirmar `DEBITOPAY_API_KEY` e `DEBITOPAY_WEBHOOK_SECRET` no backend Render; a lista de variáveis directas continua sem mostrar estas duas chaves, e sem a API key a sessão transparente não pode ser criada.
- [ ] Validar que o domínio `biblioteca-estatica.onrender.com` está autorizado na carteira e que o valor configurado `43583` é aceite pela API como `wallet_code`.
- [ ] Fazer teste Visa/Mastercard em sandbox: carregar os campos bancários, submeter cartão de teste, completar 3D Secure quando solicitado, receber webhook HTTP 200 e confirmar desbloqueio do pacote.
- [ ] Fazer teste de checkout Visa/Mastercard em sandbox antes de qualquer cobrança live.


## Jornada simplificada de compra e acesso — 2026-12-31
- [x] Simplificada a página inicial: destaque dos 2 PDFs gratuitos e ligação directa para os detalhes do lote completo.
- [x] Criada a página `/lote` com a lista dos PDFs pagos e CTA único para adquirir o pacote por 99 MT.
- [x] Simplificado o catálogo: os títulos pagos deixam de ocupar uma lista longa na página principal do catálogo; a lista completa fica na página dedicada do lote.
- [x] Páginas de entrar e criar conta passam a mostrar os 2 PDFs gratuitos acima do formulário de autenticação.
- [x] Corrigido o destino de autenticação ao abrir um livro: depois de entrar/criar conta, o utilizador regressa ao livro que pretendia abrir.
- [x] Página de pagamento distingue claramente ePay (M-Pesa/e-Mola, pagamentos nacionais) e Debito Pay (Visa/Mastercard, pagamentos nacionais e internacionais).
- [ ] Implementar e testar a opção real de descarregar todos os PDFs do pacote num único ficheiro; por enquanto, os downloads individuais continuam disponíveis na conta.
- [ ] Confirmar deploy LIVE do novo percurso e validar os fluxos de visitante, registo, login, compra e downloads em mobile e desktop.
