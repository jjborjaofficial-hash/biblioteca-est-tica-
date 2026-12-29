# HISTÓRICO — BIBLIOTECA DIGITAL

## 2026-12-29
- Pesquisa inicial de arquitectura e referências GitHub concluída.
- Definida arquitectura Next.js + TypeScript + Prisma + PostgreSQL.
- Criada aplicação: início, catálogo, detalhe do livro, registo, login, conta e pagamento.
- Criados modelos de utilizadores, livros, encomendas, direitos de acesso, downloads e eventos de pagamento.
- Implementada autenticação por telefone/palavra-passe com hash bcrypt e cookie de sessão HTTP-only.
- Normalização de telefone suporta números móveis locais de Moçambique e indicativos internacionais.
- Implementada rota protegida de download; limite de três por livro é aplicado com incremento atómico e contador visível ao utilizador.
- Consultada a documentação oficial da ePay e implementado o POST de pagamentos com Bearer, Idempotency-Key e redireccionamento para payment_url.
- Implementado callback ePay com verificação HMAC-SHA256 de X-EducavelPay-Signature, idempotência e concessão de acesso apenas após status paid.
- Callback atrasado de falha não pode rebaixar uma encomenda já paga.
- Adicionadas migrações PostgreSQL e seed idempotente para 2 livros gratuitos + 30 pagos.
- Criada base PostgreSQL gratuita de teste no Render (expira em 28-01-2027) e associada ao serviço existente através de Blueprint.
- Ligado o repositório GitHub à configuração Blueprint do Render; SESSION_SECRET gerado pelo Render e APP_URL configurado.
- Serviço Render ficou live em https://biblioteca-estatica.onrender.com; migrações aplicadas e seed executado com sucesso.
- Adicionados testes automatizados para normalização de telefone e assinatura HMAC.
- Build de produção compilou e passou a verificação de tipos. Build mais recente com testes e auditoria npm está em execução.
- Adicionados INSTRUCOES.md, MEMORIA.md, HISTORICO.md, PENDENTE.md, docs/DECISOES.md e docs/TESTES.md.
- Não foram adicionados PDFs nem segredos ePay.
