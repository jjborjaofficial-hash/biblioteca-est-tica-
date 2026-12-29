# PENDENTE — BIBLIOTECA DIGITAL

## Bloqueadores de produção
- [ ] Revogar a chave ePay sk_live_ e o segredo whsec_ que foram partilhados na conversa; gerar credenciais novas antes de qualquer cobrança real.
- [ ] Configurar no Render EPAY_SECRET_KEY (chave sk_ nova) e EPAY_WEBHOOK_SECRET (segredo whsec_ novo), sem os colocar no GitHub nem em mensagens.
- [ ] O utilizador ainda está a carregar os PDFs; não tornar o repositório privado antes de receber a confirmação dele. Depois dos uploads, migrar os PDFs para armazenamento privado persistente e alterar a visibilidade do repositório conforme autorização do utilizador.
- [ ] A base PostgreSQL actual é gratuita e temporária: migrar para plano persistente ou fazer backup/migração antes de 28-01-2027.
- [ ] Configurar armazenamento privado persistente para PDFs; o serviço Free não oferece disco persistente.
- [ ] Confirmar quais dos quatro livros já carregados serão gratuitos e quais farão parte do pacote pago; obter títulos/descrições finais dos 32 livros.
- [ ] O utilizador continuará a enviar os restantes PDFs; associar cada ficheiro ao título correcto sem expor ficheiros pagos.

## Implementação e validação
- [x] Confirmar deploy do endurecimento do checkout ePay: commit `d6558b51d83623127dac7994d3019eb6d5d5f1f2` ficou `live` no Render.
- [ ] Confirmar deploy do endpoint de reconciliação ePay e do actualizador automático da conta; último deploy observado ainda estava em fila/build.
- [x] Verificar documentação oficial ePay: consulta de pagamento `GET /v1/payments/{id}` confirmada; callback individual e webhook global documentados.
- [ ] Testar callback individual e webhook global assinado com credenciais novas, depois de o deploy de reconciliação ficar live.
- [ ] Testar checkout e reconciliação ePay em sandbox com chave sk_test_ e webhook de teste.
- [ ] Só depois da validação, configurar a chave de produção e efectuar um teste controlado.
- [ ] Testar registo, login, logout e sessão em dispositivos diferentes.
- [ ] Regra confirmada: até 3 downloads por PDF, com contador independente por livro e por utilizador. Validar também tentativas simultâneas e bloqueio no quarto download.
- [ ] Regra comercial confirmada: 99 MT é o preço único do pacote completo de 30 PDFs; nunca cobrar 99 MT por livro. O pagamento confirmado desbloqueia os 30 livros.
- [ ] Testar concessão do pacote só após confirmação de pagamento, idempotência e rejeição de montante/transacção incorrectos.
- [ ] Testar PDFs privados e fluxo completo ponta a ponta antes de divulgar a plataforma.

## Estado
Código-base implementado no GitHub. Foi iniciada uma renovação visual com cores vivas, hierarquia tipográfica, cartões, secções organizadas e adaptação a telemóvel. A página inicial, catálogo, pagamento, conta e detalhes do livro foram actualizados; as páginas de autenticação também receberam o novo tratamento visual. Deploy Render em curso, ainda por validar.
A regra de negócio está confirmada: pacote de 30 PDFs por 99 MT e 3 downloads por livro. Os quatro PDFs existentes ainda não foram associados aos títulos gratuitos/pagos; aguardar a lista final.
Nenhuma credencial partilhada na conversa foi gravada no código ou no Render. A plataforma ainda não está pronta para vendas reais.


## Estado actualizado — 2026-12-29
O endurecimento do pedido de checkout ePay está live no Render (commit d6558b5). Foi acrescentada ao GitHub main uma rota autenticada de reconciliação que consulta directamente a ePay, valida ID/referência/valor/moeda e só concede os 30 acessos quando a resposta da ePay indica `paid`. A página da conta passou a consultar automaticamente encomendas pendentes quando o comprador regressa do checkout. Deploy desta última alteração ainda por confirmar. Não foi feita transacção real nem sandbox; a plataforma continua bloqueada para vendas reais até rotação das credenciais anteriormente expostas, testes e configuração de armazenamento privado persistente.
