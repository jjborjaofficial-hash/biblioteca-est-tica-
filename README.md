# Biblioteca Digital

Aplicação web para vender uma colecção de livros digitais. Usa Next.js, TypeScript, PostgreSQL e Prisma.

## Regras do produto
- Dois livros gratuitos.
- Pacote dos restantes livros por pagamento único de 99 MT.
- Conta por nome, telefone e palavra-passe.
- Palavra-passe armazenada com hash bcrypt.
- Pagamento ePay criado no servidor e confirmado por callback assinado.
- Cada utilizador tem no máximo três downloads por livro.
- O acesso é verificado no servidor; PDFs não são servidos por URLs públicas.

## Desenvolvimento
1. Copiar `.env.example` para `.env` e configurar PostgreSQL, `SESSION_SECRET` e `APP_URL`.
2. Instalar dependências: `npm install`.
3. Aplicar migrações: `npx prisma migrate deploy`.
4. Criar os livros-base: `npm run db:seed`.
5. Executar: `npm run dev`.

## Render
Usar Node.js, comando de build `npm install && npx prisma generate && npm run build` e comando de arranque `npx prisma migrate deploy && prisma db seed && next start`. Configurar uma base de dados PostgreSQL persistente e variáveis de ambiente. Os PDFs exigem armazenamento persistente privado.

## ePay
Integração implementada conforme a documentação oficial: `POST https://checkout.epay.co.mz/api/v1/payments`, autenticação `Authorization: Bearer`, `Idempotency-Key`, valor em MZN, `external_reference`, `payment_url` e `callback_url`. O callback directo usa o cabeçalho `X-EducavelPay-Signature`, HMAC-SHA256 do corpo bruto com a chave secreta da loja. Configurar `EPAY_SECRET_KEY` no Render. Começar com `sk_test_`; só usar `sk_live_` após aprovação da loja. A confirmação no browser nunca concede acesso.

## Livros e ficheiros
O seed cria 2 entradas gratuitas e 30 entradas pagas com nomes provisórios. Substituir títulos e descrições pelos dados reais. O campo `Book.fileKey` aponta para ficheiro PDF privado dentro de `BOOK_FILES_DIR`. Não colocar PDFs pagos num repositório público.

## Limites conhecidos
- Não inclui painel administrativo nem interface de upload de PDFs.
- Títulos, descrições e PDFs reais dos livros ainda precisam ser fornecidos.
- É necessário configurar PostgreSQL e armazenamento persistente privado no Render.
- O designer ainda deve fornecer a identidade visual final; a estrutura actual mantém componentes simples e neutros.
