# Arquitectura — Biblioteca Digital

## Separação dos serviços

O repositório é agora um monorepo com duas aplicações independentes:

- `frontend/`: Next.js, páginas, componentes, estilos, animações e experiência do utilizador.
- `backend/`: Next.js API, autenticação, sessões, Prisma/PostgreSQL, ePay, webhooks e downloads autorizados.

O desenho e a identidade visual existentes foram preservados. A reorganização altera a separação técnica, não a apresentação aprovada.

## Comunicação

- O browser comunica com o frontend no domínio público.
- O frontend encaminha `/api/*` para o serviço backend através de rewrites same-origin.
- As páginas do frontend obtêm os dados do backend por HTTPS e encaminham o cookie de sessão do pedido.
- O backend é a única aplicação que liga ao PostgreSQL e contém credenciais privadas.
- A API não devolve a localização interna dos PDFs; os downloads passam pelo endpoint autenticado do backend.

## Serviços Render

| Serviço | Directório | URL |
|---|---|---|
| Frontend | `frontend/` | https://biblioteca-estatica.onrender.com |
| Backend API | `backend/` | https://biblioteca-api-hl51.onrender.com |

O frontend deve ter apenas `BACKEND_URL` e `NODE_ENV`. O backend mantém `DATABASE_URL`, `SESSION_SECRET`, `APP_URL`, `EPAY_SECRET_KEY` e `EPAY_BASE_URL`. O segredo `EPAY_WEBHOOK_SECRET` só é necessário se for usado o webhook geral da loja; o segredo antigo foi revogado e não deve ser reutilizado.

## Regras de negócio mantidas

- Pacote completo: 30 PDFs por 99 MT no total.
- Dois livros gratuitos permanecem separados do pacote.
- Pagamento só é considerado confirmado no backend após validação server-side.
- Cada utilizador tem até três downloads por PDF, com contadores independentes.

## Armazenamento de PDFs — ainda pendente

Os PDFs não devem ficar no frontend nem num repositório público. O backend já possui adaptador para object storage privado compatível com S3 e também aceita um caminho local em disco persistente. O serviço Render Free não tem disco persistente; a produção precisa de um bucket privado (por exemplo, S3/R2) ou de um disco persistente pago. O backend continuará a ser o único ponto de autorização e entrega dos ficheiros. Variáveis necessárias para S3-compatible: `S3_ENDPOINT`, `S3_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` e `S3_REGION`. Não carregar PDFs pagos para uma pasta pública do GitHub.

## Validação pendente

- Confirmar o deploy mais recente do frontend após a limpeza das variáveis antigas.
- Testar o proxy frontend → backend, registo/login/logout, catálogo, conta e download.
- Confirmar prefixo e validade da chave ePay no backend e testar checkout sandbox.
- Configurar um novo `whsec_` apenas se for utilizado o webhook geral.
- Configurar armazenamento privado persistente antes de carregar PDFs para produção.
