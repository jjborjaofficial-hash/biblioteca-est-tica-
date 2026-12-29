# Biblioteca Digital

Aplicação web para vender uma colecção de livros digitais. Usa Next.js, TypeScript, PostgreSQL e Prisma.

## Regras do produto
- Dois livros gratuitos.
- Pacote dos restantes livros por pagamento único de 99 MT.
- Conta por nome, telefone e palavra-passe.
- Palavra-passe armazenada com hash bcrypt.
- Pagamento ePay criado no servidor e confirmado por callback assinado.
- Cada utilizador tem no máximo três downloads por livro, com contador independente e actualização atómica.
- O acesso é verificado no servidor; PDFs não são servidos por URLs públicas.

## Desenvolvimento
1. Copiar `.env.example` para `.env` e configurar PostgreSQL, `SESSION_SECRET` e `APP_URL`.
2. Instalar dependências: `npm install`.
3. Aplicar migrações: `npx prisma migrate deploy`.
4. Criar os livros-base: `npm run db:seed`.
5. Executar testes: `npm test`.
6. Executar localmente: `npm run dev`.

## Render
Usar Node.js. O Blueprint `render.yaml` configura PostgreSQL gratuito de teste e o serviço web. O comando de build inclui dependências de desenvolvimento, auditoria npm, testes, geração Prisma e build Next.js. O comando de arranque é `npm start`, que aplica migrações, semeia o catálogo e inicia Next.js. A base gratuita expira em 28-01-2027; migrar para uma base persistente antes de produção. Os PDFs exigem armazenamento persistente privado, não disponível no serviço Free.

## ePay
Integração implementada conforme a documentação oficial: `POST https://checkout.epay.co.mz/api/v1/payments`, autenticação `Authorization: Bearer`, `Idempotency-Key`, valor em MZN, `external_reference`, `payment_url` e `callback_url`. O callback directo usa o cabeçalho `X-EducavelPay-Signature`, HMAC-SHA256 do corpo bruto com a chave secreta da loja. Configurar `EPAY_SECRET_KEY` no Render. Começar com `sk_test_`; só usar `sk_live_` após aprovação da loja. A confirmação no browser nunca concede acesso.

## Livros e ficheiros
O seed cria 2 entradas gratuitas e 30 entradas pagas com nomes provisórios. Substituir títulos e descrições pelos dados reais. O campo `Book.fileKey` aponta para ficheiro PDF privado dentro de `BOOK_FILES_DIR`. Não colocar PDFs pagos num repositório público.

## Limites conhecidos
- Não inclui painel administrativo nem interface de upload de PDFs.
- Títulos, descrições e PDFs reais dos livros ainda precisam ser fornecidos.
- É necessário armazenamento persistente privado no Render antes de disponibilizar downloads reais.
- O designer ainda deve fornecer a identidade visual final; a estrutura actual mantém componentes simples e neutros.


## ePay — variáveis de ambiente
- `EPAY_SECRET_KEY`: chave de API `sk_test_` em sandbox ou `sk_live_` após aprovação.
- `EPAY_WEBHOOK_SECRET`: segredo `whsec_` usado apenas na assinatura dos webhooks globais da loja.
- O callback individual por pagamento usa a assinatura `X-EducavelPay-Signature` validada com a chave `sk_`; os webhooks globais usam `X-Epay-Signature` com timestamp e `whsec_`.
- Configurar ambas as variáveis como segredos no Render. Não inserir credenciais em código, GitHub ou mensagens.
