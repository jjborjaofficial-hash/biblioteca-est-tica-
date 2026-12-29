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
