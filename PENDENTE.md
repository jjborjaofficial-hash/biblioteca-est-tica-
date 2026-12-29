# PENDENTE — BIBLIOTECA DIGITAL

## Bloqueadores de produção
- [ ] Configurar PostgreSQL persistente no Render e definir DATABASE_URL.
- [ ] Configurar EPAY_SECRET_KEY com chave sk_test_ e APP_URL com o endereço HTTPS público.
- [ ] Executar testes de pagamento ePay em sandbox; só depois considerar a chave sk_live_.
- [ ] Configurar armazenamento privado persistente para PDFs; não usar repositório público para ficheiros pagos.
- [ ] Receber os títulos, descrições e PDFs reais dos 32 livros e substituir os nomes provisórios.
- [ ] Receber a identidade visual final do designer e aplicá-la sem ornamentos laterais.

## Implementação e validação
- [ ] Testar registo, login, logout e sessão em dispositivos diferentes.
- [ ] Testar callback ePay com assinatura válida/inválida, evento repetido, montante incorrecto e transacção desconhecida.
- [ ] Testar concessão do pacote só após callback pago confirmado.
- [ ] Testar limite de três downloads por livro, incluindo tentativas concorrentes.
- [ ] Executar build de produção e corrigir todos os erros.
- [ ] Configurar domínio e testar fluxo completo em produção.

## Estado
A primeira estrutura da aplicação e a integração ePay baseada na documentação oficial estão no repositório. A plataforma ainda não está pronta para produção: faltam serviços persistentes, credenciais, PDFs reais, identidade visual e testes ponta a ponta.
