# ADR-001 — Máquina de Estados no Backend para Fluxo de Entregas

**Status:** Aceito  
**Data:** 2025-01

## Contexto
O fluxo de status das entregas (`recebida → notificado → retirada`) deve ser controlado de forma centralizada, impedindo transições inválidas, retroativas ou manipulações pelo cliente.

## Decisão
Implementar a máquina de estados **exclusivamente no backend** (NestJS), dentro do caso de uso `TransicionarStatusEntregaUseCase`. O frontend apenas solicita a transição; o backend valida e executa.

## Implementação
```typescript
const TRANSICOES_VALIDAS: Record<StatusEntrega, StatusEntrega[]> = {
  recebida: ['notificado'],
  notificado: ['retirada'],
  retirada: [],
  cancelada: [],
};
```
Qualquer tentativa de transição inválida retorna `HTTP 422 Unprocessable Entity`.

## Consequências
**Positivas:**
- Integridade garantida independente do cliente
- Auditoria centralizada de cada transição
- Regra de negócio testável unitariamente

**Negativas:**
- Frontend precisa consultar o status atual antes de exibir ações disponíveis

## Alternativas Rejeitadas
- Controle no frontend: rejeitado por insegurança e falta de auditoria centralizada
- Triggers no banco: rejeitado por dificultar testes e observabilidade
