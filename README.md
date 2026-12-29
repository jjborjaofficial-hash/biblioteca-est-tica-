# Biblioteca Digital

Aplicação web para vender uma colecção de livros digitais. Usa Next.js, TypeScript, PostgreSQL e Prisma.

## Regras do produto
- Dois livros gratuitos.
- Pacote único dos restantes 30 livros por **99 MT no total** — nunca 99 MT por livro.
- O pagamento confirmado desbloqueia o catálogo completo dos 30 PDFs pagos.
- Cada PDF pode ser descarregado até **3 vezes por utilizador**, com contador independente por livro.
- Conta por nome, telefone e palavra-passe.
- Palavra-passe armazenada com hash bcrypt.
- Pagamento ePay criado no servidor e confirmado por callback assinado.
- O acesso é verificado no servidor; PDFs não são servidos por URLs públicas.

## Experiência visual
A interface usa uma identidade visual colorida, responsiva e organizada: página inicial de apresentação, catálogo com separação entre livros gratuitos e pacote, preço global destacado, páginas de autenticação, conta pessoal e detalhe individual de cada livro. Manter boa legibilidade e adaptação a telemóveis e computadores.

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
- Títulos, descrições e PDFs reais dos livros ainda precisam ser fornecidos e associados.
- É necessário armazenamento persistente privado no Render antes de disponibilizar downloads reais.
- A documentação do webhook global ePay ainda deve ser confirmada contra o protocolo oficial antes de o activar em produção.

## ePay — variáveis de ambiente
- `EPAY_SECRET_KEY`: chave de API `sk_test_` em sandbox ou `sk_live_` após aprovação.
- `EPAY_WEBHOOK_SECRET`: segredo `whsec_` usado apenas na assinatura dos webhooks globais da loja.
- O callback individual por pagamento usa a assinatura `X-EducavelPay-Signature` validada com a chave `sk_`; os webhooks globais usam `X-Epay-Signature` com timestamp e `whsec_`.
- Configurar ambas as variáveis como segredos no Render. Não inserir credenciais em código, GitHub ou mensagens.
