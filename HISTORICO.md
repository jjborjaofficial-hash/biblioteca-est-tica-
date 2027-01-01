# HISTÓRICO — BIBLIOTECA DIGITAL

## 2026-12-29
- Criada a aplicação Next.js + TypeScript + Prisma + PostgreSQL, com catálogo de 2 livros gratuitos e pacote de 30 PDFs por 99 MT.
- Implementada autenticação por telefone e palavra-passe com bcrypt e sessão HTTP-only.
- Implementado checkout ePay com Bearer, referência idempotente, callback assinado e reconciliação do estado do pagamento.
- Implementados limites de três downloads por utilizador e por PDF.
- Serviço Render live em https://biblioteca-estatica.onrender.com; base PostgreSQL actual é temporária e precisa de migração antes de produção.
- Repositório permanece público enquanto o utilizador termina de enviar PDFs; os ficheiros não devem ser considerados protegidos até migração para armazenamento privado.
- Endurecido o pedido ePay e adicionada reconciliação GET /api/payments/status; ainda sem teste e2e confirmado com transacção sandbox.
- Corrigido o percurso de autenticação: se o comprador for enviado para login ou registo a partir do pagamento, regressa à página de pagamento depois de autenticar.
- Melhorado o diagnóstico do checkout: erros HTTP 401/403/409/422 e falha de rede passam a ter mensagens distintas; Render regista código HTTP, request ID e mensagem técnica limitada da ePay, sem expor credenciais.
- As alterações acima foram preparadas em GitHub main; confirmar build e deploy Render antes de considerar concluídas em produção.

- Separação frontend/backend implementada no monorepo: `frontend/` contém a interface visual preservada; `backend/` contém APIs, autenticação, ePay, PostgreSQL e downloads. O frontend encaminha `/api/*` para o backend e não liga directamente à base de dados.
- Render reconhece dois serviços: frontend https://biblioteca-estatica.onrender.com e backend https://biblioteca-api-hl51.onrender.com. O backend fez deploy LIVE e aplicou migrações (sem migrações pendentes), sincronizando o catálogo de 2 gratuitos + 30 pagos.
- O frontend compilou com sucesso e fez deploy LIVE; foi removida a presença de variáveis de base de dados e segredos do frontend, mantendo apenas `BACKEND_URL` e `NODE_ENV`. O redeploy decorrente desta limpeza está a ser acompanhado.
- A variável `EPAY_SECRET_KEY` foi ligada ao backend por referência segura à variável já existente no serviço antigo; o valor não foi exposto. `EPAY_WEBHOOK_SECRET` continua por configurar com um segredo novo caso seja usado o webhook geral.
- Mantida como pendência a configuração de armazenamento privado persistente para PDFs: não usar o frontend nem o repositório público como armazenamento de ficheiros pagos.
- Implementado adaptador de armazenamento privado S3-compatible no backend; os downloads passam a ler o objecto privado pelo servidor e não expõem URLs ou chaves internas. A configuração do bucket e respectivas credenciais ainda está pendente.

## 2026-12-30
- Confirmado acesso administrativo de escrita à branch `main` através da integração GitHub da conta JJB; teste registado por commit directo no histórico. Nenhum token ou segredo foi incluído no repositório.

- Preparado workflow GitHub Actions para extrair automaticamente a primeira página dos três PDFs seleccionados (O homem mais rico da Babilónia, Pai Rico, Pai Pobre e A arte de pensar claramente), converter para WebP optimizado e publicar as capas no frontend sem transferir binários pelo chat. Execução e validação das imagens/deploy ficam dependentes da execução bem-sucedida do workflow.

## 2026-12-31 — Integração Debito Pay
- Criado fornecedor de pagamento DEBITOPAY separado da ePay, com migração Prisma e distinção do fornecedor por encomenda.
- Adicionado checkout Visa/Mastercard via endpoint oficial `payment-orchestrator`, com email do cliente e idempotência por referência.
- Criado endpoint `/api/webhooks/debitopay` com verificação HMAC-SHA256 sobre timestamp + corpo bruto, comparação em tempo constante e protecção anti-replay.
- Eventos de pagamento são processados de forma idempotente; `payment.completed` desbloqueia os livros pagos activos já existentes, `payment.failed` marca a encomenda falhada e `payment.refunded` marca o reembolso e retira o acesso pago quando não existe outra encomenda paga.
- Adicionada reconciliação de estado por API como alternativa ao webhook; o processamento ePay foi isolado para não aceitar eventos da Debito Pay.
- O código público de cinco dígitos da carteira, API key e webhook secret continuam por configurar no Render; não foram inventados nem gravados no GitHub. Deploy e teste de entrega ainda por confirmar.


## 2026-12-31 — Verificação adicional Debito Pay
- Confirmado no Render que o backend está LIVE no commit `24d21d3f01956733d7b22c1cf3da01c06d9bb590` (deploy `dep-dcr1aiivcj2c73d7s86g`), com build e deploy concluídos com sucesso.
- Consultada a documentação oficial da API: `wallet_id` interno e `wallet_code` público de cinco dígitos são campos distintos; a API não deve receber o Wallet ID como substituto do código público.
- O Wallet ID `43583` aparece no painel enviado associado à carteira Visa/Mastercard da Biblioteca Estática, mas ainda falta obter o `wallet_code` público nos detalhes da carteira.
- A listagem de variáveis directas do serviço backend não mostrou `DEBITOPAY_API_KEY`, `DEBITOPAY_WALLET_CODE` nem `DEBITOPAY_WEBHOOK_SECRET`; variáveis herdadas de grupos ligados não aparecem nessa listagem. A configuração efectiva ainda precisa de confirmação no Render.
- O webhook está configurado como activo no painel, mas ainda não há entrega de teste confirmada nem HTTP 200 registado.
- Não foi iniciada qualquer cobrança real.


## 2026-12-31 — Configuração Debito Pay por decisão do utilizador
- O utilizador autorizou reutilizar o identificador `43583` que aparece associado à carteira Biblioteca Estática nos prints, sem procurar um segundo código.
- Configurada a variável `DEBITOPAY_WALLET_CODE=43583` no serviço backend Render; foi iniciado o deploy `dep-dcr7r97b9u1s73ceq30g` a partir do commit `cc7e8a2c430fb9e04817d296b75e7a7c1a446eb5`.
- Esta configuração regista a decisão operacional do utilizador; não prova por si só que a Debito Pay aceite o Wallet ID como `wallet_code`. A confirmação depende de um checkout de teste, sem cobrança real.
- A listagem de variáveis directas ainda não mostra `DEBITOPAY_API_KEY` nem `DEBITOPAY_WEBHOOK_SECRET`; confirmar se estão herdadas de um grupo de ambiente ou configurá-las no backend antes do teste completo.

## 2026-12-31 — Checkout transparente Visa/Mastercard
- Criada a página dedicada `/checkout/cartao` com resumo do pacote de 99 MT, identificação do comprador e campos Visa/Mastercard.
- Integrada a sessão transparente oficial Debito Pay: o backend pede `checkout_mode: transparent` e devolve ao browser apenas os metadados da sessão bancária, nunca a API key.
- O formulário usa o script seguro de sessão do processador, campos read-only montados pelo fornecedor e fluxo 3D Secure (`init_3ds`, `authenticate_3ds`, `pay`).
- O frontend consulta o endpoint de estado e só apresenta o pacote como desbloqueado após confirmação do servidor; o webhook e a reconciliação existentes continuam a ser a fonte de verdade.
- ePay permanece disponível como alternativa. Nenhuma cobrança real foi iniciada.
- Deploy, presença das credenciais Debito Pay no Render, autorização do domínio e teste sandbox continuam pendentes; não considerar o checkout pronto para vendas até validar estes pontos.

- Deploy da página de checkout transparente concluído no Render em 2026-12-31: frontend LIVE no deploy `dep-dcr7ufh2i80s73abne50` (commit `e5078eb8d79526e5bad4cbcd7d6a3b436ba0d3b5`); backend LIVE no deploy `dep-dcr7u8kl7ioc73bd0g20` (commit `d63fcd6f5b68a9b944861708841d0d9c924875a4`). Os dois builds passaram na compilação e verificação de tipos; backend iniciou sem migrações pendentes e sincronizou 2 livros gratuitos + 30 pagos.
- O teste de checkout com a Debito Pay não foi executado: a listagem de variáveis directas do backend não apresenta `DEBITOPAY_API_KEY` nem `DEBITOPAY_WEBHOOK_SECRET` (não é possível verificar grupos ligados por esta integração). Nenhuma cobrança foi iniciada.


## 2026-12-31 — Simplificação do percurso da Biblioteca Digital
- A página inicial foi reorganizada para destacar primeiro os 2 PDFs gratuitos e apresentar o pacote pago de forma compacta, com ligação para uma página dedicada.
- Criada a página `/lote`, com a lista dos PDFs pagos, preço único de 99 MT e botão para iniciar a aquisição.
- O catálogo foi simplificado para evitar apresentar uma lista extensa de livros pagos na página principal.
- As páginas de login e registo passaram a apresentar os dois livros gratuitos antes do formulário, mantendo o acesso/criação de conta no mesmo ecrã.
- Corrigido o retorno ao livro pretendido depois da autenticação.
- As opções de pagamento foram separadas por finalidade: ePay para M-Pesa/e-Mola (nacionais) e Debito Pay para Visa/Mastercard (nacionais e internacionais).
- A opção de descarregar os livros individualmente já existe na conta; o download agregado num único ficheiro ZIP ainda não foi implementado nem testado.
- Commits principais: `06e9ef9` (homepage), `d4518c9` (página do lote), `5140971` (login), `3ad86d4` (retorno de autenticação do livro), `7ec516b` (opções de pagamento), `43be169` (catálogo), `660c4f8` (registo) e `edc6c23` (estilos).

## 2027-01-01 — Auditoria do catálogo e migração privada Cloudflare R2
- Inventário completo da branch `main`: 90 PDFs no repositório; 30 PDFs pagos activos; 2 PDFs gratuitos em `frontend/private-samples/`; 58 PDFs adicionais fora do catálogo comercial actual.
- Confirmado que os 30 `fileKey` pagos são únicos, correspondem a ficheiros existentes e têm 30 capas distintas correctamente associadas; os ficheiros de capa também existem.
- Reforçado o workflow GitHub Actions para validar nomes, assinatura PDF, existência das capas, catálogo e downloads gratuitos. Run `53201460676` concluído com sucesso.
- Executada a migração de produção para o bucket privado Cloudflare R2: **30/30 PDFs enviados e verificados**, com confirmação de tamanho, MIME `application/pdf` e SHA-256 por `HeadObject`.
- A execução única foi desactivada após o sucesso (`RUN_BOOK_MIGRATION=false`), evitando nova migração em reinícios normais.
- Backend Render LIVE no deploy `dep-dcs1iqijnfac73abv8i0`, commit `3c3aed414bada9db131ef2549f07e52c8021d76d`; build Next.js e verificação de tipos concluídos.
- Preço actual do pacote: 109 MT. A migração dos PDFs não substitui os testes de download autenticado, quotas por livro e checkout sandbox.
- Nota de segurança: o repositório GitHub continua público e mantém PDFs na raiz; as cópias públicas podem contornar checkout e quotas. É necessário tratar a visibilidade/limpeza do histórico do repositório antes de divulgação comercial, preservando os dois PDFs gratuitos.

