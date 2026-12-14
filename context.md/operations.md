# Ambientes, operação e verificação

## Inicialização

| Contexto | Entrada e comportamento |
|---|---|
| Desenvolvimento com Compose | Na raiz, docker compose up -d --build sobe PostgreSQL 17, API Express e front Vite. Portas padrão do host: banco 5432, API 3000, front 5173. Na partida a API aplica migrations, executa seed-if-empty e depois abre o servidor |
| Produção local | make prod-up combina o Compose principal e o override de produção. Usa o mesmo banco, front compilado servido por Nginx na porta 8080 e backend compilado com migrations na partida. O fallback para index.html permite abrir diretamente uma rota React |
| Serviços publicados | A configuração do projeto usa Vercel para a SPA, Render para a API e Neon para PostgreSQL. O workflow de deploy da main aguarda a CI, aciona o Render, verifica o SHA publicado em /health e então publica o build da Vercel |
| Dados de demonstração | O seed lê fixtures locais e passa pelos serviços de negociação. seed-if-empty verifica a contagem de usuários. A sincronização integral do catálogo tem ciclo próprio, com workflow semanal na main, segunda-feira às 06h UTC |

[Compose](../docker-compose.yml) · [Override de produção](../docker-compose.prod.yml) · [Imagem da API](../backend/Dockerfile) · [Deploy](../.github/workflows/deploy.yml) · [Sincronização](../.github/workflows/catalog-sync.yml)

A aplicação usa DATABASE_URL em tempo de execução e o Prisma CLI lê PRISMA_DATABASE_URL. JWT_SECRET exige ao menos 16 caracteres. O seed exige senhas distintas para as contas administrativa e de demonstração. CORS_ORIGIN aceita uma lista separada por vírgula; CORS_ORIGIN_REGEX acrescenta origens que correspondem à expressão. O front incorpora VITE_API_URL na compilação. Ao trocar o endereço da API publicada, confira o build do front e a origem autorizada pela API. [Variáveis de exemplo](../.env.example) · [Validação do ambiente](../backend/src/config/env.ts) · [Prisma CLI](../backend/prisma.config.ts) · [Configuração do front](../frontend/src/config.js)

## Sinais para diagnóstico

| Sintoma ou pergunta | Primeiro ponto de inspeção |
|---|---|
| A API iniciou? Ela alcança o banco? | GET /health retorna status e versão do processo. GET /health/ready executa SELECT 1; uma falha devolve 503. O healthcheck da imagem usa /health |
| Uma requisição falhou no navegador | Correlacione x-request-id da resposta com o log Pino. O middleware preserva um ID válido ou gera um UUID. 4xx sai em warn, 5xx em error; o log automático filtra OPTIONS e as sondas de saúde |
| Detalhe antigo, catálogo incompleto ou TCGdex lenta | Confira idioma, tabelas de catálogo e CardCache. O índice do seed é parcial. No detalhe, cache vencido pode responder durante a renovação. Sem cópia, timeout remoto vira 504; outra indisponibilidade vira 502 |
| A confirmação ficou lenta | Com OTEL_EXPORTER_OTLP_ENDPOINT configurado, a instrumentação carregada antes do servidor exporta spans HTTP, Express e Prisma. Correlacione trade.accept com as operações SQL e a duração da transação. O perfil local de traces inclui Jaeger |

[Logger HTTP](../backend/src/middlewares/requestLogger.ts) · [Instrumentação](../backend/src/instrumentation.ts) · [Sondas](../backend/src/app.ts) · [Logs e traces](../docs/observabilidade-e-performance.md)

## O que cada suíte verifica

| Escopo | Comando e evidência |
|---|---|
| Backend isolado | npm test em backend roda Jest. Os testes junto a services, utils, schemas e middlewares cobrem regras, tradução de erros, transições e falhas externas com dependências controladas |
| Banco e HTTP | make test-int na raiz usa PostgreSQL de teste. A suíte cobre contrato HTTP, consultas, travas, rollback, conservação de quantidade e snapshots. A infraestrutura de teste possui configuração própria |
| Front | npm test em frontend roda Vitest com jsdom. Os testes das páginas e componentes exercitam navegação, estados da tela e ações. O suporte de teste usa providers e MSW para simular respostas HTTP |
| Fluxo completo | make e2e usa Cypress com aplicação e banco locais. As especificações exercitam autenticação, coleção, wishlist, anúncios, troca e moderação. A tarefa de reset trunca dados de usuário e repõe o seed; exige E2E_PERMITIR_RESET=1 e banco descartável |
| CI | O workflow de backend gera Prisma Client, verifica tipos, compila e mede cobertura. O front passa por lint, cobertura e build. Os limites de linhas são 95% no backend e 40% no front; as demais métricas têm limites próprios. O E2E roda em workflow separado |

[Testes de integração](../backend/test/integration) · [Cobertura backend](../backend/jest.coverage.config.js) · [Vitest](../frontend/vite.config.js) · [Configuração Cypress](../e2e/cypress.config.js) · [CI](../.github/workflows/ci.yml) · [Guia de testes](../docs/testes.md)
