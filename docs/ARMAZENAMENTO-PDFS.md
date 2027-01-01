# Catálogo e armazenamento privado de PDFs

Atualizado em 2027-01-01.

## Estado implementado

- Os dois PDFs gratuitos continuam fixos: **Pai Rico, Pai Pobre** e **O Homem Mais Rico da Babilónia**.
- Os downloads gratuitos usam uma rota allowlist `/free-samples/:slug` no frontend e não exigem conta.
- O catálogo pago inicial contém 30 registos, cada um com título real, nome de ficheiro (`fileKey`) e capa associada.
- O seed do backend sincroniza 2 livros gratuitos + 30 pagos.
- A página do catálogo usa as capas extraídas; a página de detalhe e a área pessoal só devem apresentar a ação de download paga quando o armazenamento estiver configurado.
- O workflow `.github/workflows/smoke-downloads.yml` testa a API, o catálogo, os dois downloads gratuitos (HTTP, MIME, assinatura PDF e tamanho) e duas capas publicadas.

## Verificação em produção — 2027-01-01

- Frontend Render: deploy `dep-dcrq3mcaqiuc73afm50g`, estado `live`, commit `4b7fa61`.
- Backend Render: deploy `dep-dcrq2113iqcc73frb5sg`, estado `live`, commit `c6d1379`.
- API: 32 livros confirmados (2 gratuitos + 30 pagos).
- Downloads gratuitos: ambos testados externamente com HTTP 200, MIME `application/pdf` e assinatura PDF válida. Pai Rico, Pai Pobre: 6.786.244 bytes; O Homem Mais Rico da Babilónia: 897.703 bytes.
- Capas do lote: 30/30 testadas no site, HTTP 200, MIME `image/webp`, e associação única a cada PDF.
- Workflow de smoke tests: [execução 53141606719 — sucesso](https://github.com/jjborjaofficial-hash/biblioteca-est-tica-/actions/runs/53141606719).

## Segurança — bloqueio atual

O repositório GitHub `jjborjaofficial-hash/biblioteca-est-tica-` está atualmente **público** e contém PDFs na raiz. Consequentemente, os ficheiros aí guardados podem ser obtidos diretamente no GitHub, sem passar pelo checkout nem pelos limites de download. Não é seguro tratar a raiz do repositório como armazenamento privado de livros pagos.

O backend suporta:
1. bucket S3-compatible privado, com `S3_ENDPOINT`, `S3_BUCKET`, `S3_ACCESS_KEY_ID` e `S3_SECRET_ACCESS_KEY`; ou
2. um diretório privado persistente montado no serviço e indicado por `BOOK_FILES_DIR`.

No Render atualmente não estão configuradas as quatro credenciais S3 nem um disco privado persistente. Por isso, `BOOK_FILES_DIR` fica vazio. O backend não deve anunciar os PDFs pagos como disponíveis até existir armazenamento privado real. **Não configurar `BOOK_FILES_DIR=..` enquanto o repositório for público.**

## Inventário e lotes

O manifesto de capas contém 88 entradas. Duas correspondem às amostras gratuitas e há duas entradas do mesmo PDF de **Como Convencer as Pessoas a Fazer o que Você Quer**. Assim, o inventário observado corresponde a 85 PDFs pagos distintos, não a 90 PDFs pagos distintos. Faltam cinco PDFs distintos para formar três lotes completos de 30.

O checkout atualmente implementado continua a vender um único pacote de 30 PDFs por 99 MT. Não dividir pagamentos, preços ou direitos de acesso em três lotes sem definir primeiro a regra comercial.

## Próximas ações para concluir os downloads pagos

- Ligar um bucket S3-compatible privado e carregar os 30 PDFs associados ao lote atual, ou configurar um disco privado persistente no backend.
- Confirmar a integridade dos ficheiros (assinatura PDF e tamanho) no armazenamento.
- Executar testes autenticados de entitlement e limite individual de três downloads por PDF.
- Só então mostrar os botões pagos como disponíveis e declarar o download pago concluído.
