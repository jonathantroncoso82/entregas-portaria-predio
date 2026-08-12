# BFF — Backend for Frontends

## Decisão
O sistema adota um **BFF único** embutido no próprio Next.js (API Routes / Route Handlers), dado que há apenas um cliente web (tablet/desktop na portaria). Não há justificativa de custo/complexidade para BFFs separados neste estágio.

## Responsabilidades do BFF (Next.js API Routes)
| Rota BFF | Responsabilidade |
|---|---|
| `POST /api/auth/login` | Troca credenciais por JWT, armazena refresh token em cookie HttpOnly |
| `GET /api/entregas` | Agrega lista de entregas com paginação e filtros |
| `POST /api/entregas` | Orquestra criação: solicita pre-signed URL ao backend, confirma upload |
| `GET /api/relatorios` | Formata dados para exibição em tabelas/gráficos |
| `GET /api/unidades` | Lista unidades/destinatários para autocomplete |

## Fluxo de Autenticação via BFF
```
Browser → BFF (Next.js API Route) → Backend NestJS
         ↑ cookie HttpOnly (refresh token)
         ↓ Authorization: Bearer <JWT>
```

## Evolução Futura
Se surgir um app mobile nativo, criar BFF dedicado (NestJS Gateway) expondo endpoints otimizados para mobile, sem alterar o BFF web atual.

## Benefícios
- JWT nunca exposto ao JavaScript do browser
- Adaptação de payload sem poluir o backend de domínio
- SSR do Next.js pode pré-buscar dados com credenciais server-side
