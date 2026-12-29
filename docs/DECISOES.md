# Decisões técnicas e de produto

## Âmbito
- Dois livros gratuitos.
- 30 livros pagos como um pacote único de 99 MT.
- Sem subscrições, carrinho complexo, marketplace, avaliações ou painel administrativo.
- Conta com nome, telefone e palavra-passe; sem Google e sem OTP por SMS.

## Arquitectura
- Next.js App Router + TypeScript.
- Aplicação modular monolítica.
- PostgreSQL + Prisma.
- Rotas API server-side para autenticação, pagamentos, callbacks e downloads.

## Segurança
- Hash bcrypt para palavras-passe.
- Cookie de sessão HTTP-only, Secure em produção e SameSite Lax.
- Acesso a livros e PDFs sempre validado no servidor.
- Callback ePay validado por HMAC-SHA256 sobre o corpo bruto.
- Eventos de pagamento idempotentes.
- Nunca conceder acesso por parâmetros de URL ou redireccionamento do browser.
- Três downloads por livro, com actualização atómica para suportar pedidos simultâneos.

## ePay
- Criar pagamento via POST /api/v1/payments.
- Redireccionar o comprador para payment_url.
- Usar callback_url e X-EducavelPay-Signature.
- Segredo apenas no Render, nunca no GitHub.
- Usar primeiro sk_test_; sk_live_ apenas após aprovação.

## Ficheiros
- PDFs pagos fora de caminhos públicos.
- Render Free não tem disco persistente; não carregar PDFs reais até existir armazenamento privado persistente.
- Não usar o repositório público como alojamento de PDFs pagos.

## Design
- O designer externo define identidade visual, cores, fontes, imagens e composição.
- Implementação mantém componentes simples e neutros.
- Não adicionar fitas, faixas ou ornamentos decorativos nas laterais/extremidades.
