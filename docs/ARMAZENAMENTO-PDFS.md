# Catálogo, capas e armazenamento privado de PDFs

Atualizado em 2027-01-01.

## Inventário auditado do repositório

A árvore completa da branch `main` foi analisada:

- **90 ficheiros PDF** no repositório, no total.
- **30 PDFs pagos** associados ao catálogo activo (`livro-01` a `livro-30`).
- **2 PDFs gratuitos** servidos separadamente a partir de `frontend/private-samples/`.
- **58 PDFs adicionais** fora do catálogo comercial actual. Não fazem parte do pacote de 109 MT e não devem ser adicionados automaticamente ao lote.
- Os 30 `fileKey` pagos são únicos e cada nome corresponde exactamente a um PDF existente na raiz do repositório.
- Os 30 PDFs pagos têm associação individual a **30 capas distintas**; os respectivos ficheiros de capa existem em `frontend/public`.
- O manifesto `frontend/public/data/pdf-covers.json` tem 88 entradas, correspondentes ao inventário de PDFs da raiz. A validação do lote usa as 30 associações exactas do catálogo, sem confundir livros adicionais com os produtos vendidos.

O workflow `.github/workflows/smoke-downloads.yml` verifica automaticamente os 30 nomes, a assinatura `%PDF-`, a existência das capas e a correspondência entre catálogo e manifesto. Também informa quantos PDFs adicionais ficam fora do lote.

## Produto e acesso

- Os dois PDFs gratuitos são **Pai Rico, Pai Pobre** e **O Homem Mais Rico da Babilónia**.
- O pacote pago contém exactamente os 30 títulos do catálogo, por **109 MT no total** (não por PDF).
- Um pagamento confirmado desbloqueia os 30 livros pagos.
- Cada utilizador tem uma quota independente de até 3 downloads por cada PDF pago.
- Os dois PDFs gratuitos não consomem a quota dos livros pagos.

## Armazenamento privado

O backend usa Cloudflare R2 através do adaptador S3, com leitura privada pelo servidor. As variáveis de ligação R2 estão configuradas no serviço backend Render. Em 2027-01-01, a migração de produção confirmou 30/30 objectos carregados no bucket privado, cada um verificado por tamanho, MIME e SHA-256.

A ferramenta `backend/scripts/migrate-books-to-r2.ts`:
1. obtém os ficheiros pela origem versionada do repositório (ou por `SOURCE_PDFS_DIR`, quando fornecida);
2. valida os 30 ficheiros antes de escrever qualquer objecto;
3. verifica assinatura PDF, nomes únicos e segurança dos caminhos;
4. envia cada PDF para o bucket privado;
5. confirma tamanho, MIME `application/pdf` e SHA-256 através de `HeadObject`.

Comando de simulação: `npm run migrate:books -- --dry-run`.
Comando de migração: `npm run migrate:books`.

A execução única em produção é controlada pela variável `RUN_BOOK_MIGRATION=true` no backend Render. O arranque executa a migração antes de iniciar o servidor; depois de confirmar 30/30, a variável deve regressar a `false` para evitar trabalho repetido em reinícios futuros.

**Estado da migração:** <badge>30/30 concluídos</badge> Os 30 PDFs pagos foram enviados e cada objecto foi confirmado por `HeadObject`. Deploy final backend LIVE: `dep-dcs1iqijnfac73abv8i0`, commit `3c3aed414bada9db131ef2549f07e52c8021d76d`. A variável `RUN_BOOK_MIGRATION` foi reposta em `false` após a execução única.

## Segurança do repositório

O repositório contém PDFs na raiz e é público. Enquanto esses ficheiros permanecerem aí, podem ser descarregados directamente do GitHub, contornando checkout, entitlement e limites de download. O armazenamento privado no R2 não elimina essa exposição da cópia pública.

Não usar a raiz do repositório como armazenamento de produção nem configurar `BOOK_FILES_DIR=..`. Depois de confirmar a migração e os downloads em produção, os ficheiros pagos e os PDFs adicionais que não devam ser públicos devem ser removidos da árvore pública do GitHub ou o repositório deve ter a visibilidade ajustada, preservando os ficheiros-fonte num local privado autorizado. Os dois PDFs gratuitos devem continuar disponíveis pela rota pública própria.

## Testes de produção

O workflow automatizado verifica:
- saúde da API e ligação ao R2;
- catálogo com 32 registos (2 gratuitos + 30 pagos);
- os dois downloads gratuitos, incluindo HTTP, MIME, assinatura PDF e tamanho;
- os 30 PDFs pagos, nomes, assinatura e correspondência de capa;
- as 30 capas publicadas com HTTP 200 e MIME WebP.

A migração R2 está concluída. Continua a ser necessário validar com uma conta de utilizador o fluxo de download pago e o limite independente de três downloads por livro. O teste de pagamento em sandbox é separado da validação dos ficheiros e não deve iniciar qualquer cobrança real automaticamente.
