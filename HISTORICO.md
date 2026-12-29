# HISTÓRICO — BIBLIOTECA DIGITAL

## 2026-12-29
- Pesquisa inicial de arquitectura e referências GitHub concluída.
- Definida arquitectura Next.js + TypeScript + Prisma + PostgreSQL.
- Criada primeira estrutura da aplicação: início, catálogo, detalhe do livro, registo, login, conta e pagamento.
- Criados modelos de utilizadores, livros, encomendas, direitos de acesso, downloads e eventos de pagamento.
- Implementada autenticação por telefone/palavra-passe com hash bcrypt e cookie de sessão HTTP-only.
- Implementada rota protegida de download com controlo de três downloads por livro e indicação dos downloads restantes.
- Consultada a documentação oficial da ePay e implementado o POST de pagamentos com Bearer, Idempotency-Key e redireccionamento para payment_url.
- Implementado callback ePay com verificação HMAC-SHA256 de X-EducavelPay-Signature, idempotência e concessão de acesso apenas após status paid.
- Adicionada migração inicial PostgreSQL e migração de URL de pagamento.
- Criada base PostgreSQL gratuita de teste no Render (expira em 28-01-2027) e associada ao serviço existente através de Blueprint.
- Ligado o repositório GitHub à configuração Blueprint do Render; SESSION_SECRET gerado pelo Render e APP_URL configurado.
- Build inicial do Next.js compilou e passou a verificação de tipos antes da configuração NODE_ENV.
- Detectado que NODE_ENV=production fazia npm omitir devDependencies; comando de build do Render alterado para npm install --include=dev.
- Adicionados documentos de memória, instruções, histórico e pendências.
- Não foram adicionados PDFs nem segredos ePay.
- Deploy mais recente ainda aguarda confirmação de build, migrações, seed e arranque.
