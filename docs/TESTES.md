# Plano e evidências de testes

## Automatizados
Executar com `npm test`.
- Normalização de telefone local moçambicano.
- Preservação de indicativos internacionais.
- Rejeição de telefone inválido sem indicativo.
- Verificação de assinatura HMAC-SHA256 e rejeição de assinatura falsa.

## Build
Executar com `npm run build`.
- Next.js production build.
- Verificação TypeScript.
- Geração do cliente Prisma.

## Verificações já observadas no Render
- Build Next.js compilou e passou a verificação de tipos.
- Duas migrações PostgreSQL aplicadas.
- Seed executado para criar os 32 registos do catálogo.
- Next.js iniciou e ficou Ready; serviço Render ficou live.

## Testes ainda pendentes
- Registo, login e logout reais.
- Sessão em dois dispositivos.
- Checkout ePay com chave de teste.
- Callback com assinatura válida e inválida.
- Repetição de callback e prevenção de downgrade de estado.
- Acesso pago só depois de callback pago.
- Três downloads por livro, inclusive concorrência.
- PDFs privados no armazenamento persistente.
- Fluxo completo ponta a ponta.


## Integração ePay — cobertura acrescentada
- Pedido de checkout: endpoint, autenticação Bearer, montante MZN, referência, callback e Idempotency-Key.
- Assinatura do callback individual com HMAC-SHA256 e rejeição de assinatura falsa.
- Assinatura de webhook global whsec_ sobre timestamp + corpo bruto.
- Rejeição de webhook fora da janela temporal de cinco minutos.
- Rejeição de assinatura global incorrecta.

## Configuração de produção
- EPAY_SECRET_KEY contém apenas a chave sk_ da API.
- EPAY_WEBHOOK_SECRET contém apenas o segredo whsec_ do webhook global.
- Nunca reutilizar uma variável para os dois segredos.


## Reconciliação de estado ePay
- [x] Rota de servidor autenticada consulta GET /v1/payments/{id}; não confia em parâmetros de estado enviados pelo browser.
- [x] Valida ID da transacção, referência externa, montante e moeda MZN.
- [x] Estado paid actualiza encomenda e concede os 30 acessos dentro de transacção idempotente.
- [x] Estados failed/cancelled actualizam apenas encomendas ainda pendentes; nunca rebaixam uma encomenda paga.
- [x] Página da conta consulta automaticamente uma encomenda pendente após o retorno do checkout.
- [ ] Testar em sandbox os quatro estados, falha de rede, resposta adulterada e repetição da consulta.
- [ ] Confirmar deploy Render e testar rota com sessão autenticada e sem sessão.
