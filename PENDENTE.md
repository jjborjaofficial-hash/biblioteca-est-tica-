# PENDENTE — BIBLIOTECA DIGITAL

## Bloqueadores de produção
- [ ] Revogar a chave ePay sk_live_ e o segredo whsec_ que foram partilhados na conversa; gerar credenciais novas antes de qualquer cobrança real.
- [ ] Configurar no Render EPAY_SECRET_KEY (chave sk_ nova) e EPAY_WEBHOOK_SECRET (segredo whsec_ novo), sem os colocar no GitHub nem em mensagens.
- [ ] O utilizador ainda está a carregar os PDFs; não tornar o repositório privado antes de receber a confirmação dele. Depois dos uploads, migrar os PDFs para armazenamento privado persistente e alterar a visibilidade do repositório conforme autorização do utilizador.
- [ ] A base PostgreSQL actual é gratuita e temporária: migrar para plano persistente ou fazer backup/migração antes de 28-01-2027.
- [ ] Configurar armazenamento privado persistente para PDFs; o serviço Free não oferece disco persistente.
- [ ] Confirmar quais dos quatro livros já carregados serão gratuitos e quais farão parte do pacote pago; obter títulos/descrições finais dos 32 livros.
- [ ] O utilizador continuará a enviar os restantes PDFs; associar cada ficheiro ao título correcto sem expor ficheiros pagos.

## Implementação e validação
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

## Estado
Código-base implementado no GitHub. A plataforma está live no Render, mas não está pronta para vendas reais. O checkout ainda precisa de teste real em sandbox; nenhuma transacção ePay foi confirmada. O utilizador mantém o repositório público enquanto termina os uploads; não alterar a visibilidade sem autorização.
