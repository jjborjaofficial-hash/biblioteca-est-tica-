# Biblioteca Digital

Aplicação web para vender uma colecção de livros digitais. O projecto usa Next.js, TypeScript, PostgreSQL e Prisma.

## Regras do produto
- Dois livros gratuitos.
- Pacote dos restantes livros por pagamento único de 99 MT.
- Conta por nome, telefone e palavra-passe.
- A palavra-passe é armazenada com hash bcrypt.
- A confirmação de compra depende de webhook autenticado da ePay.
- Cada utilizador tem no máximo três downloads por livro.
- O acesso é verificado no servidor; os PDFs não devem ser servidos por URLs públicas.

## Desenvolvimento
1. Copiar `.env.example` para `.env` e configurar PostgreSQL e `SESSION_SECRET`.
2. Instalar dependências: `npm install`.
3. Gerar cliente: `npx prisma generate`.
4. Aplicar migrações: `npx prisma migrate dev --name init`.
5. Criar os livros-base: `npm run db:seed`.
6. Executar: `npm run dev`.

## Render
Usar Node.js, comando de build `npm install && npx prisma generate && npm run build` e comando de arranque `npx prisma migrate deploy && npm start`. Configurar uma base de dados PostgreSQL persistente e variáveis de ambiente. O serviço Free não deve ser tratado como armazenamento permanente de PDFs.

## ePay — bloqueio de produção
O adaptador está intencionalmente fechado até existir documentação oficial confirmada para endpoint, autenticação, corpo do pedido, resposta e assinatura dos webhooks. Não activar pagamentos reais com um contrato presumido. O webhook implementado espera evento assinado HMAC-SHA256 com `event_id`, `reference`, `transaction_id`, `status` e `amount`; confirmar/ajustar estes campos à documentação ePay antes de produção.

## Livros e ficheiros
O seed cria 2 entradas gratuitas e 30 entradas de catálogo com nomes provisórios. Substituir títulos/descrições pelos dados reais. O campo `Book.fileKey` aponta para ficheiro PDF privado dentro de `BOOK_FILES_DIR`. Não colocar PDFs pagos num repositório público. É necessário armazenamento persistente privado no alojamento.

## Limites actuais
- Não inclui painel administrativo nem upload de PDFs pela interface.
- O checkout real aguarda a especificação ePay.
- É necessário adicionar migração inicial Prisma antes de executar `prisma migrate deploy`; executar `npx prisma migrate dev --name init` localmente e versionar a pasta `prisma/migrations`.
