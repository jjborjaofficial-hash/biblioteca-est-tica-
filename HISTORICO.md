# HISTÓRICO — BIBLIOTECA DIGITAL

## 2026-12-29
- Pesquisa inicial de arquitectura e referências GitHub concluída.
- Definida arquitectura Next.js + TypeScript + Prisma + PostgreSQL.
- Criada primeira estrutura da aplicação: início, catálogo, detalhe do livro, registo, login, conta e pagamento.
- Criados modelos de utilizadores, livros, encomendas, direitos de acesso, downloads e eventos de pagamento.
- Implementada autenticação por telefone/palavra-passe com hash bcrypt e cookie de sessão HTTP-only.
- Implementada rota protegida de download com controlo de três downloads por livro.
- Consultada a documentação oficial da ePay e implementado o POST de pagamentos com Bearer, Idempotency-Key e redireccionamento para payment_url.
- Implementado callback ePay com verificação HMAC-SHA256 de X-EducavelPay-Signature, idempotência e concessão de acesso apenas após status paid.
- Adicionada migração inicial PostgreSQL e migração de URL de pagamento.
- Adicionados documentos de memória, instruções, histórico e pendências.
- Não foram adicionados PDFs nem segredos.
- Build e testes integrados ainda não foram executados neste ambiente.
