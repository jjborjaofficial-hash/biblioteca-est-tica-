# Biblioteca Digital — Frontend

Aplicação Next.js responsável pela experiência visual, páginas públicas, catálogo, autenticação visual e área pessoal. Mantém a identidade visual aprovada no projecto original.

O frontend não liga à base de dados nem contém credenciais ePay. Os dados e operações são obtidos do Backend API por HTTP. O proxy Next.js encaminha `/api/*` para o serviço backend, preservando a sessão same-origin no navegador.

Variável de servidor: `BACKEND_URL` (URL HTTPS do serviço API). Não colocar segredos neste serviço.
