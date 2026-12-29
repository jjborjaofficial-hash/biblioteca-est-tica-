# PENDENTE — BIBLIOTECA DIGITAL

## Bloqueadores de produção
- [ ] Obter e validar documentação oficial da API ePay: endpoint, autenticação, payload de criação, resposta, callbacks e assinatura do webhook.
- [ ] Configurar credenciais ePay como variáveis privadas no Render (nunca no GitHub).
- [ ] Criar PostgreSQL persistente no Render e definir DATABASE_URL.
- [ ] Criar e versionar a migração inicial Prisma.
- [ ] Configurar armazenamento privado persistente para PDFs; não usar repositório público para ficheiros pagos.
- [ ] Receber os títulos, descrições e PDFs reais dos 32 livros e substituir os nomes provisórios.

## Implementação e validação
- [ ] Testar registo, login, logout e sessão em dispositivos diferentes.
- [ ] Testar webhook ePay com assinatura real, eventos repetidos, montante incorrecto e transacção desconhecida.
- [ ] Testar concessão do pacote só após pagamento confirmado.
- [ ] Testar limite de três downloads por livro, incluindo tentativas concorrentes.
- [ ] Executar build de produção e corrigir todos os erros.
- [ ] Configurar domínio e testar fluxo completo em produção.

## Estado
A primeira estrutura de aplicação e os módulos-base foram preparados. A plataforma ainda não está pronta para produção: pagamento ePay, base de dados, migrações, PDFs reais e testes de integração estão pendentes.
