# HISTÓRICO — BIBLIOTECA DIGITAL

## 2026-12-29
- Criada a aplicação Next.js + TypeScript + Prisma + PostgreSQL, com catálogo de 2 livros gratuitos e pacote de 30 PDFs por 99 MT.
- Implementada autenticação por telefone e palavra-passe com bcrypt e sessão HTTP-only.
- Implementado checkout ePay com Bearer, referência idempotente, callback assinado e reconciliação do estado do pagamento.
- Implementados limites de três downloads por utilizador e por PDF.
- Serviço Render live em https://biblioteca-estatica.onrender.com; base PostgreSQL actual é temporária e precisa de migração antes de produção.
- Repositório permanece público enquanto o utilizador termina de enviar PDFs; os ficheiros não devem ser considerados protegidos até migração para armazenamento privado.
- Endurecido o pedido ePay e adicionada reconciliação GET /api/payments/status; ainda sem teste e2e confirmado com transacção sandbox.
- Corrigido o percurso de autenticação: se o comprador for enviado para login ou registo a partir do pagamento, regressa à página de pagamento depois de autenticar.
- Melhorado o diagnóstico do checkout: erros HTTP 401/403/409/422 e falha de rede passam a ter mensagens distintas; Render regista código HTTP, request ID e mensagem técnica limitada da ePay, sem expor credenciais.
- As alterações acima foram preparadas em GitHub main; confirmar build e deploy Render antes de considerar concluídas em produção.
