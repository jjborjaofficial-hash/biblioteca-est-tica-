# Conteúdo da Biblioteca

O catálogo é mantido em `catalogo.json`: duas entradas em `free` e trinta em `paid`. Editar títulos e descrições nesse ficheiro; o seed sincroniza os dados na base PostgreSQL em cada arranque.

## PDFs privados
- `fileKey` é o caminho relativo dentro de `BOOK_FILES_DIR`, por exemplo `gratuitos/livro-01.pdf` ou `pagos/livro-03.pdf`.
- Não colocar PDFs pagos no repositório GitHub público.
- O serviço Render Free não tem disco persistente. Configurar armazenamento privado persistente no Render antes de carregar os PDFs.
- Um livro sem `fileKey` aparece no catálogo, mas o download responde que o PDF ainda não foi disponibilizado.
