# HISTÓRICO — BIBLIOTECA DIGITAL

## 2026-12-29
- Pesquisa inicial de arquitectura e referências GitHub concluída.
- Definida arquitectura Next.js + TypeScript + Prisma + PostgreSQL.
- Criada primeira estrutura da aplicação: páginas de início, catálogo, livro, registo, login, conta e pagamento.
- Criados modelos de utilizadores, livros, encomendas, direitos de acesso, downloads e eventos de pagamento.
- Implementada base de autenticação por telefone/palavra-passe com hash bcrypt e cookie de sessão HTTP-only.
- Implementada rota protegida de download com controlo de três downloads por livro.
- Preparada rota de webhook com validação HMAC e idempotência por ID de evento.
- Integração ePay mantida bloqueada até confirmação do contrato oficial; sem pagamento simulado.
- Documentos de memória, instruções, histórico e pendências adicionados.
- Não foram adicionados PDFs nem segredos.
- Validação de build/produção ainda não concluída.
