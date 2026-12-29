# PENDENTE — BIBLIOTECA DIGITAL

## Bloqueadores de produção
- [ ] A base PostgreSQL actual é gratuita e temporária: migrar para plano persistente ou fazer backup/migração antes de 28-01-2027.
- [ ] Configurar EPAY_SECRET_KEY com chave sk_test_ no Render; só passar a sk_live_ depois de testar e de a loja estar aprovada.
- [ ] Configurar armazenamento privado persistente para PDFs; o serviço Free não oferece disco persistente. Não usar repositório público para ficheiros pagos.
- [ ] Receber os títulos, descrições e PDFs reais dos 32 livros e substituir os nomes provisórios.
- [ ] Receber a identidade visual final do designer e aplicá-la sem ornamentos laterais.

## Implementação e validação
- [ ] Confirmar resultado dos testes automatizados e rever o relatório npm audit; corrigir vulnerabilidades com actualizações compatíveis.
- [ ] Testar registo, login, logout e sessão em dispositivos diferentes.
- [ ] Testar pagamento ePay em sandbox com a chave sk_test_.
- [ ] Testar callback ePay com assinatura válida/inválida, evento repetido, montante incorrecto e transacção desconhecida.
- [ ] Testar concessão do pacote só após callback pago confirmado.
- [ ] Testar limite de três downloads por livro, incluindo tentativas concorrentes.
- [ ] Testar fluxo completo em produção antes de divulgar o link.

## Estado
Código-base implementado no GitHub e serviço Render live. PostgreSQL de teste, migrações e seed de 32 livros concluídos. A plataforma ainda não está pronta para vendas reais: faltam chave ePay, PDFs reais, armazenamento privado persistente, migração para base de dados permanente, identidade visual e testes ponta a ponta.
