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


## 2026-12-29 — endurecimento da integração ePay
- Separada a autenticação da API (EPAY_SECRET_KEY) da assinatura de webhooks globais (EPAY_WEBHOOK_SECRET).
- Adicionado suporte a callback individual X-EducavelPay-Signature e webhook global X-Epay-Signature com timestamp, HMAC-SHA256 e janela anti-replay de cinco minutos.
- O processamento de eventos usa upsert idempotente e valida referência, ID da transacção, montante e moeda antes de conceder acesso.
- Adicionado teste automatizado de assinatura do webhook global e exemplo da nova variável de ambiente.
- Credenciais de produção partilhadas na conversa não foram gravadas nem configuradas; rotação obrigatória antes de activar cobranças reais.

- Endurecido o checkout ePay: validação do prefixo da chave secreta, URL base oficial, URL de checkout HTTPS, referência, valor e moeda; normalização da resposta e reutilização da encomenda pendente com a mesma Idempotency-Key. Commit live no Render: d6558b51d83623127dac7994d3019eb6d5d5f1f2.
- Criada rota autenticada GET /api/payments/status para consultar GET /v1/payments/{id} no servidor, validar a resposta e reconciliar estados pending/paid/failed/cancelled. A concessão dos 30 livros é idempotente e apenas ocorre quando a ePay confirma paid.
- Adicionado actualizador automático na página /conta para consultar encomendas pendentes após o regresso do checkout. Deploy Render destas últimas alterações pendente de validação.
