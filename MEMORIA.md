# MEMÓRIA DO PROJECTO

## Produto
Biblioteca Digital simples para venda de livros digitais. A página inicial explica a oferta; existem dois livros gratuitos e um pacote único com os restantes por 99 MT.

## Conta e acesso
Registo com nome, telefone e palavra-passe. Sem Google. Palavra-passe com hash bcrypt. O utilizador pode entrar noutro dispositivo com as mesmas credenciais.

## Pagamentos
ePay é o meio pretendido. A compra só liberta o pacote depois de confirmação do servidor. Não considerar redirect como prova. Contrato técnico ePay ainda por confirmar; nenhuma cobrança real está activa.

## Downloads
Cada utilizador pode descarregar cada livro no máximo três vezes. Contagem independente por livro. PDFs pagos devem ficar em armazenamento privado persistente.

## Design
Designer externo define a identidade visual. Código deve manter componentes simples e neutros, sem inventar cores/fontes/ornamentos. Não usar fitas decorativas laterais ou nas extremidades.

## Operação
GitHub + Render + ePay + ChatGPT. Não publicar segredos no repositório. Render precisa de PostgreSQL persistente e armazenamento privado para os PDFs.
