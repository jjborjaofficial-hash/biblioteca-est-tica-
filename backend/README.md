# Biblioteca Digital — Backend API

Serviço separado responsável por autenticação, sessões, catálogo de dados, PostgreSQL/Prisma, pagamentos ePay, webhooks e downloads privados.

## Endpoints
- `GET /api/health`
- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
- `GET /api/books`, `GET /api/books/:slug`
- `GET /api/account`
- `POST /api/payments/checkout`, `GET /api/payments/status`
- `POST /api/webhooks/epay`
- `GET /api/downloads/:slug`

A interface pública consome estes endpoints através do proxy same-origin do frontend. As credenciais ePay e `SESSION_SECRET` ficam exclusivamente neste serviço. O backend não devolve `fileKey` ao frontend; só expõe se existe ficheiro. Os PDFs são entregues pelo endpoint autenticado e com limite individual de três downloads.

## Ambiente
`DATABASE_URL`, `SESSION_SECRET`, `APP_URL`, `EPAY_SECRET_KEY`, `EPAY_BASE_URL`, `EPAY_WEBHOOK_SECRET`, `BOOK_FILES_DIR`.

## Executar
`npm install`, `npx prisma generate`, `npx prisma migrate deploy`, `npm run dev`.
