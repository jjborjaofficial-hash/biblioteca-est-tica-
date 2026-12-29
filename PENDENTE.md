# PENDENTE — BIBLIOTECA DIGITAL

## Bloqueadores de produção
- [ ] Revogar a chave ePay sk_live_ e o segredo whsec_ que foram partilhados na conversa; gerar credenciais novas antes de qualquer cobrança real.
- [ ] Configurar no Render EPAY_SECRET_KEY (chave sk_ nova) e EPAY_WEBHOOK_SECRET (segredo whsec_ novo), sem os colocar no GitHub nem em mensagens.
- [ ] Tornar o repositório GitHub privado: os quatro PDFs actualmente estão no histórico de um repositório público. Depois de o tornar privado, retirar os PDFs do branch main e migrá-los para armazenamento privado persistente.
- [ ] A base PostgreSQL actual é gratuita e temporária: migrar para plano persistente ou fazer backup/migração antes de 28-01-2027.
- [ ] Configurar armazenamento privado persistente para PDFs; o serviço Free não oferece disco persistente.
- [ ] Confirmar quais dos quatro livros serão gratuitos e quais farão parte do pacote pago; obter títulos/descrições finais dos 32 livros.
- [ ] Receber a identidade visual final do designer e aplicá-la sem ornamentos laterais.

## Implementação e validação
- [ ] Confirmar resultado do deploy que inclui a validação dupla de webhook ePay.
- [ ] Testar callback individual (X-EducavelPay-Signature) e webhook global (X-Epay-Signature + whsec_).
- [ ] Testar checkout ePay em sandbox com chave sk_test_ e webhook de teste.
- [ ] Só depois da validação, configurar a chave de produção e efectuar um teste controlado.
- [ ] Testar registo, login, logout e sessão em dispositivos diferentes.
- [ ] Confirmar limite de downloads por livro e por conta (a regra final de dois ou três ainda precisa de confirmação).
- [ ] Testar concessão do pacote só após confirmação de pagamento, idempotência e rejeição de montante/transacção incorrectos.
- [ ] Testar PDFs privados e fluxo completo ponta a ponta antes de divulgar a plataforma.

## Estado
Código-base implementado no GitHub e serviço Render live na versão anterior. Integração ePay está em correcção para suportar callback individual e webhook global assinado com segredo whsec_ separado. Nenhuma credencial partilhada na conversa foi gravada no código ou no Render. A plataforma ainda não está pronta para vendas reais.
