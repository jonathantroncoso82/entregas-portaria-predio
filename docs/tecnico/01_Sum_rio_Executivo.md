# Sumário Executivo — Nava Flow · Registro de Entregas

## Visão
Sistema web fullstack greenfield para digitalizar o controle de entregas na portaria de edifícios, eliminando registros em papel e reduzindo em ~70% o tempo de registro.

## Decisões Arquiteturais Chave
1. **Next.js + NestJS (TypeScript)**: stack unificada, tipagem forte ponta a ponta.
2. **AWS ECS Fargate**: containers sem gestão de servidores, escala automática.
3. **Clean Architecture no backend**: casos de uso isolados, testabilidade máxima.
4. **Máquina de estados no domínio**: integridade do fluxo de status garantida no servidor.
5. **Notificações assíncronas (SES/SNS)**: desacopladas do fluxo principal.
6. **Upload direto ao S3 via pre-signed URL**: reduz carga no backend.

## Benefícios Esperados
- Rastreabilidade 100% digital de encomendas
- Redução de extravios e reclamações
- Auditoria completa e conformidade LGPD
- Disponibilidade alinhada ao horário de funcionamento do prédio
- Latência de registro < 3 segundos (P95)

## Riscos Identificados
| Risco | Mitigação |
|---|---|
| Falha de notificação | Fila SQS com retry + DLQ |
| Perda de foto | S3 com versionamento e replicação |
| Acesso indevido | JWT + RBAC + logs CloudWatch |
